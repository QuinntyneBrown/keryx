import { expect, test, type Page } from '@playwright/test';
import { ForbiddenPage } from '../../../frontend/e2e/page-objects/admin/forbidden.page';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { SettingsPage } from '../../../frontend/e2e/page-objects/admin/settings.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { SignInPage } from '../../../frontend/e2e/page-objects/admin/sign-in.page';
import { addSource, adminCall, adminGet, collect, detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 2 · Staff signs in. Everything here is the real admin app on a recording stage: the
// "Sign in" button starts the API's own OpenID Connect flow, the session is a row in the stage's
// database, and every status below is what the API answered this browser. The identity provider
// is the stage's stand-in (tools/video-record/stage/identity.mjs): one page, an account chooser
// with two invented people, in place of the organisation's real provider.

/** Where the browser is, inside the app: the path and its query. */
const where = (page: Page) => {
  const url = new URL(page.url());
  return `${url.pathname}${url.search}`;
};

/** What one admin read answers this browser: the status, the problem's `code` and the caching header. Nothing else of a body. */
const ask = (page: Page, route: string) =>
  page.evaluate(async (route) => {
    const response = await fetch(route, { credentials: 'include', cache: 'no-store' });
    const body = await response.json().catch(() => null);
    return { status: response.status, code: (body?.code as string | undefined) ?? null, cacheControl: response.headers.get('cache-control') };
  }, route);

/** The browser's cookies for the admin's origin: each name and its flags, never a value. A name's random tail is cut. */
const cookies = async (page: Page) =>
  (await page.context().cookies(stage.web)).map(({ name, httpOnly, secure, sameSite }) => ({
    name: name.replace(/^(\.AspNetCore\.(?:Antiforgery|Correlation|OpenIdConnect\.Nonce))\..*$/, '$1.…'),
    httpOnly, secure, sameSite,
  }));

const count = async (table: string) => Number((await stage.sql(`select count(*) from "${table}"`))[0][0]);
const words = (text: string) => text.replace(/\s+/g, ' ').trim();

test('journey 2: staff signs in', async ({ page, browser }) => {
  const screen = new SignInPage(page);
  const forbidden = new ForbiddenPage(page);
  const shell = new ShellPage(page);
  const overview = new OverviewPage(page);
  const runs = new RunsPage(page);
  const settings = new SettingsPage(page);
  const web = new URL(stage.web).origin;
  const card = page.locator('.empty');

  // Every document the browser asks for on the way through a sign-in: its status, host and path (never a query).
  const hops: string[] = [];
  page.on('response', (response) => {
    const request = response.request();
    if (!request.isNavigationRequest() || request.frame() !== page.mainFrame()) return;
    const url = new URL(response.url());
    hops.push(`${response.status()} ${url.host}${url.pathname}`);
  });

  const atProvider = () => page.waitForURL((url) => url.origin !== web && url.pathname === '/authorize');
  const choose = (who: 'staff' | 'visitor') => page.locator(`[data-person="${who}"]`).click();
  /** Settings › Account, where "Sign out" is (L2-041 AC3). */
  const openAccount = async () => {
    await settings.open();
    await expect(settings.form).toBeVisible();
    await expect(settings.signedInAs).toBeVisible();
    await settings.signOut.scrollIntoViewIfNeeded();
  };
  const signOut = async () => {
    await settings.signOut.click();
    await expect(screen.notice).toContainText('You’re signed out');
  };

  // Off camera, in a window of its own: something for staff to see once they are in. Four
  // stand-in sites are added and collected once, and that window signs out again.
  const backstage = await browser.newContext({ baseURL: stage.web });
  const setup = await backstage.newPage();
  await signIn(setup, 'staff');
  for (const host of ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example']) await addSource(setup, host);
  await collect(setup);
  await adminCall(setup, 'POST', '/admin/v1/auth/sign-out');
  await backstage.close();

  // ── 1. Signed out: any admin route leads to Sign in ───────────────────────────────────────
  await frame(page, 'XL');
  await page.goto('/');
  await expect(screen.heading).toHaveText('Sign in to Keryx');
  await expect(screen.navigation).toHaveCount(0);
  await shot(page, 'sign-in');
  await detail(card, 'card-sign-in', 20);
  fact('signedOut', { asked: '/', shown: where(page), me: await ask(page, '/admin/v1/me'), runs: await ask(page, '/admin/v1/runs'), cookies: await cookies(page), sessions: await count('StaffSessions') });
  fact('screen', { heading: await screen.heading.innerText(), text: await card.locator('.empty__text').innerText(), button: words(await screen.button.innerText()) });
  for (const size of ['XS', 'M', 'L'] as Size[]) {
    await frame(page, size);
    await shot(page, `sign-in-${size.toLowerCase()}`);
  }
  await frame(page, 'XL');

  // ── 2. "Sign in": the browser goes to the identity provider ───────────────────────────────
  // The button's busy state ("Redirecting…") lasts only until the browser leaves the page, and a
  // held request freezes the page for every screenshot call, so it is not filmed (L2-039 AC2 is
  // proved by sign-in.spec.ts and SignInTests).
  hops.length = 0;
  await screen.button.click();
  await atProvider();
  const authorize = new URL(page.url());
  const chooser = page.locator('main');
  await expect(chooser.locator('h1')).toHaveText('Choose an account');
  await shot(page, 'provider');
  await detail(chooser, 'chooser', 20);
  const sent = (name: string) => authorize.searchParams.get(name);
  fact('provider', {
    host: authorize.host, path: authorize.pathname, title: await page.title(),
    heading: await chooser.locator('h1').innerText(), to: await chooser.locator('p').innerText(), note: await chooser.locator('small').innerText(),
    people: await chooser.locator('button[data-person]').allInnerTexts(),
    asked: { response_type: sent('response_type'), code_challenge_method: sent('code_challenge_method'), client_id: sent('client_id'), scope: sent('scope') },
    // The three values that bind this sign-in to this browser: recorded as lengths, never as values.
    lengths: { state: sent('state')?.length ?? 0, nonce: sent('nonce')?.length ?? 0, code_challenge: sent('code_challenge')?.length ?? 0 },
  });

  // ── 3. Staff land in the app ───────────────────────────────────────────────────────────────
  await choose('staff');
  await page.waitForURL((url) => url.origin === web && url.pathname === '/');
  await expect(shell.userName).toHaveText('Miriam Okafor');
  await expect(overview.headline).toBeVisible();
  await expect(overview.latestItems.first()).toBeVisible();
  await shot(page, 'overview');
  await detail(shell.footer, 'sidebar-foot', 8);
  await detail(shell.footer.locator('.sidebar__user'), 'person', 12);
  fact('hops', [...hops]);
  fact('staff', {
    landed: where(page), heading: await overview.heading.innerText(),
    me: await ask(page, '/admin/v1/me'), profile: await adminGet(page, '/admin/v1/me'),
    shell: { initials: words(await shell.avatar.innerText()), name: await shell.userName.innerText(), role: await shell.userRole.innerText() },
    cookies: await cookies(page), sessions: await count('StaffSessions'),
    // No source of this film fails, so the Runs link carries no failing-sources badge (L2-042 AC3).
    badges: await shell.badges.count(),
    // What a script in the page can reach: cookie names it can read, and the keys of both storages.
    scriptReads: await page.evaluate(() => ({
      cookies: document.cookie.split('; ').filter(Boolean).map((pair) => pair.split('=')[0]),
      localStorage: Object.keys(localStorage), sessionStorage: Object.keys(sessionStorage),
    })),
  });

  // ── 4. Sign out, from Settings › Account ───────────────────────────────────────────────────
  await openAccount();
  await shot(page, 'account');
  await detail(settings.account, 'account-section', 8);
  fact('account', { heading: await settings.accountHeading.innerText(), label: await settings.signedInLabel.innerText(), value: await settings.signedInAs.innerText() });
  const sessionsBefore = await count('StaffSessions');
  await signOut();
  await shot(page, 'signed-out');
  await detail(card, 'card-signed-out', 20);
  const signedOut = {
    shown: where(page), notice: words(await screen.notice.innerText()), button: words(await screen.button.innerText()),
    me: await ask(page, '/admin/v1/me'), runs: await ask(page, '/admin/v1/runs'), cookies: await cookies(page),
    sessions: { before: sessionsBefore, after: await count('StaffSessions') },
  };
  // Back, after signing out: the app asks who is signed in again, and shows Sign in (L2-041 AC4).
  await page.goBack();
  await page.waitForURL((url) => url.searchParams.has('return'));
  await expect(screen.heading).toHaveText('Sign in to Keryx');
  await expect(settings.form).toHaveCount(0);
  // The address names no state, so the card is plain Sign in, not "You're signed out" (L2-041 AC4).
  await expect(screen.notice).toHaveCount(0);
  await shot(page, 'back');
  await detail(card, 'card-back', 20);
  fact('signOut', {
    ...signedOut,
    back: {
      shown: where(page), state: new URL(page.url()).searchParams.get('state'), adminForm: await settings.form.count(),
      notices: await screen.notice.count(), heading: await screen.heading.innerText(), button: words(await screen.button.innerText()),
    },
  });

  // ── 5. A deep link is kept through sign-in ─────────────────────────────────────────────────
  await page.goto('/runs');
  await expect(screen.heading).toHaveText('Sign in to Keryx');
  await shot(page, 'sign-in-return');
  const kept = where(page);
  await screen.button.click();
  await atProvider();
  await choose('staff');
  await page.waitForURL((url) => url.origin === web && url.pathname === '/runs');
  await expect(runs.heading).toHaveText('Runs');
  await expect(runs.runs.first()).toBeVisible();
  await expect(shell.userName).toHaveText('Miriam Okafor');
  await shot(page, 'runs');
  fact('deepLink', { asked: '/runs', shown: kept, landed: where(page), heading: await runs.heading.innerText() });

  // On a phone the sidebar's footer is not shown: the person is read, and signs out, in Settings › Account.
  await frame(page, 'XS');
  await openAccount();
  await shot(page, 'account-xs');
  await signOut();
  await shot(page, 'signed-out-xs');
  await frame(page, 'XL');

  // An address outside the app is not a place to return to: Overview instead (L2-039 AC1).
  const elsewhere = 'https://elsewhere.example/';
  await page.goto(`/sign-in?return=${encodeURIComponent(elsewhere)}`);
  await screen.button.click();
  await atProvider();
  await choose('staff');
  await page.waitForURL((url) => url.pathname !== '/authorize' && !url.pathname.startsWith('/admin/v1'));
  await expect(shell.userName).toHaveText('Miriam Okafor');
  fact('outside', { asked: elsewhere, landedHost: new URL(page.url()).host, landed: where(page) });
  await openAccount();
  await signOut();

  // ── 6. A person who is not staff is refused ────────────────────────────────────────────────
  await page.goto('/');
  await expect(screen.heading).toHaveText('Sign in to Keryx');
  await screen.button.click();
  await atProvider();
  await choose('visitor');
  await page.waitForURL(/\/forbidden/);
  await expect(forbidden.heading).toHaveText('This account can’t open Keryx admin');
  await expect(forbidden.reference).toBeVisible();
  await shot(page, 'forbidden');
  await detail(card, 'card-forbidden', 20);
  fact('visitor', {
    landed: new URL(page.url()).pathname, heading: await forbidden.heading.innerText(), text: await card.locator('.empty__text').innerText(),
    action: words(await card.locator('.empty__actions').innerText()), navigation: await forbidden.navigation.count(),
    me: await ask(page, '/admin/v1/me'), runs: await ask(page, '/admin/v1/runs'), cookies: await cookies(page), sessions: await count('StaffSessions'),
  });
  await frame(page, 'XS');
  await shot(page, 'forbidden-xs');
  await frame(page, 'XL');

  // "Sign in with a different account": the session is ended and the provider is asked to offer the choice again.
  await forbidden.switchAccount();
  await atProvider();
  await expect(chooser.locator('h1')).toHaveText('Choose an account');
  await shot(page, 'provider-again');
  fact('switch', { prompt: new URL(page.url()).searchParams.get('prompt'), heading: await chooser.locator('h1').innerText(), sessions: await count('StaffSessions') });
  // Who Keryx has recorded as staff after all of this: the name and role the provider gave.
  fact('staffRecorded', await stage.sql('select "Name", "Role" from "StaffMembers" order by "Name"'));
});
