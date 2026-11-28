import { expect, test, type Locator } from '@playwright/test';
import { OverviewPage } from '../../../frontend/e2e/page-objects/admin/overview.page';
import { RunsPage } from '../../../frontend/e2e/page-objects/admin/runs.page';
import { ShellPage } from '../../../frontend/e2e/page-objects/admin/shell.page';
import { addSource, adminCall, adminGet, collect, runFinished, detail, fact, frame, shot, signIn, stage, type RunView, type Size } from '../../../tools/video-record/shots';

// Journey 20 · Staff mutes an issue. Everything here is the real admin app on a recording stage:
// collection runs the worker really executes against the stand-in sites
// (tools/video-record/stage/world.mjs), issues it stores in the stage's database, alert e-mails
// it really sends to the stage's mail sink. The sources, the runs and the alert address are set
// up off camera; the mute, its Undo, the mute again and the unmute are done on the Runs screen.
const SITES = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example', 'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
const LAKESHORE = '“Source blocked Keryx” for Lakeshore Wellness Collective';
const ALERTS_TO = 'alerts@keryx.example';

const text = async (locator: Locator) => (await locator.allInnerTexts()).map((t) => t.replace(/\s+/g, ' ').trim());

interface Issue { id: string; severity: string; kind: string; subject_name: string | null; detail: string; consecutive_runs: number; since: string; muted: boolean; state: string }
interface Run extends RunView { issues: Issue[] }
interface OpenIssues { items: { id: string; subject_name?: string | null; [key: string]: unknown }[]; total: number }

test('journey 20: staff mutes an issue', async ({ page }) => {
  const runs = new RunsPage(page);
  const overview = new OverviewPage(page);
  const shell = new ShellPage(page);
  const lakeshoreRow = runs.issues.filter({ hasText: 'Lakeshore Wellness Collective' });
  const brendanRow = runs.issues.filter({ hasText: "St. Brendan's Parish Athletics" });

  // What the issues are, as the API serves them: each one's state, and how many are open.
  const issuesOf = async (runId: string) => (await adminGet<Run>(page, `/admin/v1/runs/${runId}`)).issues
    .map(({ id, kind, subject_name, consecutive_runs, muted, state }) => ({ id, kind, source: subject_name, consecutive_runs, muted, state }));
  const open = async () => {
    const served = await adminGet<OpenIssues>(page, '/admin/v1/issues?state=open');
    return { total: served.total, sources: served.items.map((item) => item.subject_name ?? null) };
  };
  const attention = async () => ({
    note: (await overview.openCount.count()) ? (await overview.openCount.first().innerText()).trim() : null,
    titles: await text(overview.issueTitles),
    sources: await text(overview.issueSources),
    metas: await text(overview.issueMetas),
  });
  const showRun = async (id: string) => {
    await runs.open(`?run=${id}`);
    await expect(runs.detailMeta).toContainText(id);
    await expect(runs.issues.first()).toBeVisible();
  };
  const toIssues = async () => {
    await runs.detail.locator('section[aria-labelledby="issues-title"]').scrollIntoViewIfNeeded();
  };
  // The Runs link's failing-sources badge (L2-042 AC3): its digit, and the link as it is read.
  const badge = async () => ({
    count: (await shell.runsBadge.count()) ? (await shell.runsBadgeCount.innerText()).trim() : null,
    read: (await shell.runsLink.ariaSnapshot()).trim(),
  });
  const issuesSection = () => runs.detail.locator('section[aria-labelledby="issues-title"]');

  await frame(page, 'XL');
  await signIn(page, 'staff', '/');

  // Off camera: the nine sources, an alert address, and a first run.
  for (const host of SITES) await addSource(page, host);
  const settings = await adminGet<Record<string, unknown>>(page, '/admin/v1/settings');
  const saved = await adminCall<Record<string, unknown>>(page, 'PUT', '/admin/v1/settings', { ...settings, alert_email: ALERTS_TO });
  if (saved.status !== 200) throw new Error(`Saving the alert address answered ${saved.status}: ${JSON.stringify(saved.body)}`);
  fact('alerts', { to: saved.body['alert_email'], streak: saved.body['alert_failure_streak'] });
  const first = await collect(page) as Run;
  fact('first', { id: first.id, outcome: first.outcome, sources_ok: first['sources_ok'], sources_failed: first['sources_failed'] });
  fact('firstIssues', await issuesOf(first.id));
  fact('openBefore', await open());

  // Overview's Needs attention, before.
  await overview.open();
  await expect(overview.issueCards.first()).toBeVisible();
  await shot(page, 'overview-before');
  await detail(overview.attention, 'attention-before', 12);
  fact('attentionBefore', await attention());
  await expect(shell.runsBadge).toBeVisible();
  await detail(shell.runsLink, 'badge-before', 8);
  fact('badgeBefore', await badge());

  // The run's issues on the Runs screen, each with Mute.
  await showRun(first.id);
  await toIssues();
  await shot(page, 'runs-before');
  await detail(issuesSection(), 'issues-before', 10);
  fact('issuesBefore', { titles: await text(runs.issueTitles), details: await text(runs.issueDetails), mutes: await runs.issueMutes().count(), mutedBadges: await runs.mutedBadges.count() });

  // Mute, through the screen.
  await runs.issueMute(LAKESHORE).click();
  await expect(runs.toastTitle).toBeVisible();
  await expect(runs.issueUnmute(LAKESHORE)).toBeFocused();
  await shot(page, 'muted');
  await detail(runs.toast, 'toast-muted', 12);
  await detail(lakeshoreRow, 'row-muted', 10);
  fact('toast', { title: (await runs.toastTitle.innerText()).trim(), text: (await runs.toastText.innerText()).trim(), action: (await runs.toastAction.innerText()).trim() });
  fact('afterMute', { badges: await text(runs.mutedBadges), unmute: (await runs.issueUnmute(LAKESHORE).innerText()).trim(), focused: true, issues: await issuesOf(first.id), open: await open() });

  // Undo, from the notification.
  await runs.toastAction.click();
  await expect(runs.mutedBadges).toHaveCount(0);
  await expect(runs.issueMute(LAKESHORE)).toBeFocused();
  await expect(runs.toast).toHaveCount(0);
  await shot(page, 'undone');
  await detail(lakeshoreRow, 'row-undone', 10);
  fact('afterUndo', { badges: await runs.mutedBadges.count(), mutes: await runs.issueMutes().count(), issues: await issuesOf(first.id), open: await open() });

  // Mute again, and leave it.
  await runs.issueMute(LAKESHORE).click();
  await expect(runs.issueUnmute(LAKESHORE)).toBeFocused();
  await expect(runs.toastTitle).toBeVisible();
  await runs.toast.getByRole('button', { name: 'Dismiss' }).click();
  await expect(runs.toast).toHaveCount(0);
  fact('mutedAgain', { issues: await issuesOf(first.id), open: await open() });

  // Needs attention no longer lists it.
  await overview.open();
  await expect(overview.issueCards.first()).toBeVisible();
  await expect(overview.issueSources.filter({ hasText: 'Lakeshore' })).toHaveCount(0);
  await shot(page, 'overview-muted');
  await detail(overview.attention, 'attention-muted', 12);
  fact('attentionMuted', await attention());
  await detail(shell.runsLink, 'badge-muted', 8);
  fact('badgeMuted', await badge());

  // Two more runs, off camera: the muted issue keeps its streak, and the alerts go out for the others.
  const second = await collect(page) as Run;
  const third = await collect(page) as Run;
  fact('later', [second, third].map((run) => ({ id: run.id, outcome: run.outcome })));
  const thirdIssues = await issuesOf(third.id);
  fact('thirdIssues', thirdIssues);
  fact('openThird', await open());
  const mail = await stage.mail();
  fact('mail', mail.map(({ to, subject, text: body }) => ({ to, subject, lakeshore: /Lakeshore/.test(body + subject), first: body.split('\n').filter((l) => l.trim()).slice(0, 4) })));

  await showRun(third.id);
  await expect(runs.mutedBadges).toHaveCount(1);
  await toIssues();
  await shot(page, 'runs-third');
  await detail(issuesSection(), 'issues-third', 10);
  await detail(lakeshoreRow, 'row-third', 10);
  fact('issuesThird', { titles: await text(runs.issueTitles), streaks: await runs.issueStreaks(), badges: await text(runs.mutedBadges) });

  // Runs with the muted issue, at four widths.
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await showRun(third.id);
    await expect(runs.mutedBadges).toHaveCount(1);
    await toIssues();
    await shot(page, `runs-${size.toLowerCase()}`);
  }

  await overview.open();
  await expect(overview.issueCards.first()).toBeVisible();
  await shot(page, 'overview-third');
  await detail(overview.attention, 'attention-third', 12);
  fact('attentionThird', await attention());

  // Unmute, through the screen.
  await showRun(third.id);
  await toIssues();
  await runs.issueUnmute(LAKESHORE).click();
  await expect(runs.mutedBadges).toHaveCount(0);
  await expect(runs.issueMute(LAKESHORE)).toBeFocused();
  await shot(page, 'unmuted');
  await detail(lakeshoreRow, 'row-unmuted', 10);
  fact('afterUnmute', { toasts: await runs.toast.count(), issues: await issuesOf(third.id), open: await open() });

  await overview.open();
  await expect(overview.issueCards.first()).toBeVisible();
  await shot(page, 'overview-unmuted');
  await detail(overview.attention, 'attention-unmuted', 12);
  fact('attentionUnmuted', await attention());
  await detail(shell.runsLink, 'badge-unmuted', 8);
  fact('badgeUnmuted', await badge());

  // St. Brendan's comes back: its issue is over, and an issue that is over cannot be muted.
  const brendan = thirdIssues.find((issue) => issue.source === "St. Brendan's Parish Athletics")!;
  // The fourth run is started off camera while Runs is open: the screen follows it, and when it
  // ends the badge is read again, without a reload.
  await stage.site('stbrendans.example', { mode: 'ok' });
  const badgeThird = await badge();
  const started = await adminCall<{ id: string }>(page, 'POST', '/admin/v1/runs');
  if (started.status !== 202) throw new Error(`Starting the fourth run answered ${started.status}: ${JSON.stringify(started.body)}`);
  await runs.open(`?run=${third.id}`);
  await expect(runs.runNow).toHaveText('Collecting…');
  await shell.markDocument();
  await expect(shell.runsBadgeCount).not.toHaveText(badgeThird.count ?? '', { timeout: 120_000 });
  const fourth = await runFinished(page, started.body.id) as Run;
  await detail(shell.runsLink, 'badge-recovered', 8);
  fact('badgeRecovered', { before: badgeThird, after: await badge(), reloaded: !(await shell.documentWasKept()), toast: await text(page.locator('.toast__title')) });
  fact('fourth', { id: fourth.id, outcome: fourth.outcome, sources_ok: fourth['sources_ok'], sources_failed: fourth['sources_failed'] });
  fact('fourthIssues', await issuesOf(fourth.id));
  fact('brendanOnThird', (await issuesOf(third.id)).find((issue) => issue.id === brendan.id));
  const refused = await adminCall<Record<string, unknown>>(page, 'POST', `/admin/v1/issues/${brendan.id}/mute`);
  fact('closedMute', { request: `POST /admin/v1/issues/${brendan.id}/mute`, status: refused.status, body: refused.body });
  const mailAfter = await stage.mail();
  fact('mailAfter', mailAfter.slice(mail.length).map(({ to, subject }) => ({ to, subject })));

  await showRun(third.id);
  await toIssues();
  await expect(brendanRow).toBeVisible();
  await shot(page, 'runs-closed');
  await detail(brendanRow, 'row-closed', 10);
  fact('closedRow', { mute: await brendanRow.getByRole('button', { name: /^Mute / }).count(), unmute: await brendanRow.getByRole('button', { name: /^Unmute / }).count(), text: (await brendanRow.innerText()).replace(/\s+/g, ' ').trim() });

});
