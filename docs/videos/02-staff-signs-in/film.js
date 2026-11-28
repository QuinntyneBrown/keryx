// Journey 2 · Staff signs in. Ten scenes on the 93 BPM grid of Beautiful Boom Bap (a bar is 2.58 s).
// The pictures are the running admin app on a recording stage, taken by shots.ts: the sign-in is
// the API's own OpenID Connect flow against the stage's stand-in identity provider, and every line
// a terminal prints is read from facts.js, which the recording wrote. Every position is a pure
// function of the scene's time (docs/videos/README.md).
const { ease, prog, facts } = Film;
const { at, part, onBeat, onBrowser, closeup, pop, fact, terminal, title, pill, prompt, ok, bad, warn, dim, key, volt, opening, closing, wipeInto, push, zoomOut, zoomIn, bug } = Film.kit;

const KICKER = 'Journey 2 · Staff signs in';
const status = (answer) => (answer?.status ?? 0) < 300 ? ok(answer?.status ?? '') : bad(answer?.status ?? '');
const code = (answer) => (answer?.code ? `  ${warn(answer.code)}` : '');
const flags = (c) => [c.httpOnly ? 'HttpOnly' : '', c.secure ? 'Secure' : '', `SameSite=${c.sameSite}`].filter(Boolean).join(' · ');
const out = facts.signedOut ?? {};
const staff = facts.staff ?? {};
const visitor = facts.visitor ?? {};
const left = facts.signOut ?? {};
const provider = facts.provider ?? {};
// The sign-in card in a 1440 × 900 shot: the top 360 px, the middle 960.
const CARD = 'aspect-ratio:960/360;object-fit:cover;object-view-box:inset(0% 16.7% 60% 16.7%)';

// ── Act 1: in ────────────────────────────────────────────────────────────────────────────────
opening('hook', {
  kicker: KICKER,
  words: 'Staff come in,',
  accent: 'others don’t.',
  width: 860,
  device: (S) => onBrowser(S, 'sign-in', 1000, 330, 860, S.beat(3), { tilt: 3 }),
});

Film.scene('signin', (S) => `
  <div class="fill field--paper"><div class="grid-lines"></div>
  ${title(S, 'L2-039 AC1 · L2-040 AC1', 'Signed out,', 'only Sign in.', 110, 170, 820)}
  ${terminal(S, 'the admin API, signed out', [
    [`${key('GET /admin/v1/me')}    ${status(out.me)}`],
    [`${key('GET /admin/v1/runs')}  ${status(out.runs)}`],
    [`${dim('Cache-Control:')} ${out.me?.cacheControl ?? ''}`],
  ], onBeat(S, part('signin', 0, 0.6)), `${at(110, 640, 760)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('card-sign-in', `${at(980, 260, 840)}`, pop(S, onBeat(S, part('signin', 0, 0.2)), { tilt: 1 }))}
  </div>`);

Film.scene('provider', (S) => `
  <div class="fill field--ink"><div class="grid-lines"></div>
  ${title(S, 'L2-039 AC2', 'One redirect,', 'to the provider.', 110, 150, 800)}
  ${terminal(S, 'what the browser asked for', [
    ...(facts.hops ?? []).map((hop) => {
      const [code, where] = hop.split(' ');
      return [`${code.startsWith('2') ? ok(code) : volt(code)} ${key(where)}`];
    }),
    [''],
    [`${dim('response_type')} ${provider.asked?.response_type ?? ''}  ${dim('method')} ${provider.asked?.code_challenge_method ?? ''}`],
    [`${dim('state')} ${provider.lengths?.state ?? 0} ${dim('chars')} · ${dim('nonce')} ${provider.lengths?.nonce ?? 0} · ${dim('challenge')} ${provider.lengths?.code_challenge ?? 0}`],
  ], onBeat(S, part('provider', 0, 0.12)), `${at(110, 470, 820)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${onBrowser(S, 'provider', 1010, 200, 820, onBeat(S, part('provider', 0, 0.62)), { tilt: -2, url: provider.host ?? 'localhost' })}
  ${closeup('chooser', `${at(1160, 520, 520)}`, pop(S, onBeat(S, part('provider', 0, 0.8)), { tilt: 2 }))}
  </div>`);

Film.scene('landed', (S) => `
  <div class="fill field--volt">
  ${title(S, 'L2-039 AC4, AC5 · L2-042 AC1', 'Miriam is in,', 'by name.', 110, 150, 760)}
  ${onBrowser(S, 'overview', 900, 170, 920, S.beat(1), { tilt: -2 })}
  ${closeup('person', `${at(1010, 760, 400)}`, pop(S, onBeat(S, part('landed', 0, 0.45)), { tilt: -2 }))}
  ${terminal(S, 'what the browser holds', [
    [`${key('GET /admin/v1/me')}  ${status(staff.me)}`],
    [`  ${staff.profile?.initials ?? ''} · ${staff.profile?.name ?? ''} · ${staff.profile?.role ?? ''}`],
    ...(staff.cookies ?? []).map((c) => [`${key(c.name)}`]),
    ...(staff.cookies ?? []).map((c) => [`  ${ok(flags(c))}`]),
    [`${dim('script reads')} ${(staff.scriptReads?.cookies ?? []).length} ${dim('cookies')} · ${dim('storage keys')} ${(staff.scriptReads?.localStorage ?? []).length + (staff.scriptReads?.sessionStorage ?? []).length}`],
  ], onBeat(S, part('landed', 0, 0.62)), `${at(110, 560, 720)};font-size:22px`, { every: S.BEAT * 0.5 })}
  </div>`);

Film.scene('deeplink', (S) => {
  const link = facts.deepLink ?? {};
  return `
  <div class="fill field--blue" ${push(S)}>
  ${title(S, 'L2-039 AC1', 'Asked for Runs,', 'back on Runs.', 110, 150, 800)}
  ${terminal(S, 'where the browser went', [
    [`${dim('asked  ')} ${key(link.asked ?? '')}`],
    [`${dim('shown  ')} ${link.shown ?? ''}`],
    [`${dim('landed ')} ${ok(link.landed ?? '')}`],
  ], onBeat(S, part('deeplink', 0, 0.2)), `${at(110, 560, 760)};font-size:22px`, { every: S.BEAT })}
  ${onBrowser(S, 'sign-in-return', 960, 170, 640, onBeat(S, part('deeplink', 0, 0.15)), { tilt: -3 })}
  ${onBrowser(S, 'runs', 1120, 470, 680, onBeat(S, part('deeplink', 0, 0.8)), { tilt: 2 })}
  </div>`;
}, { after: 0.6 });

// ── Act 2: out ───────────────────────────────────────────────────────────────────────────────
Film.scene('refused', (S) => `
  <div class="fill field--paper" ${push(S)}><div class="grid-lines"></div>
  ${title(S, 'L2-040 AC2', 'Not on the list,', 'not let in.', 110, 150, 800)}
  ${terminal(S, 'the admin API, as Daniel Reyes', [
    [`${key('GET /admin/v1/me')}    ${status(visitor.me)}${code(visitor.me)}`],
    [`${key('GET /admin/v1/runs')}  ${status(visitor.runs)}${code(visitor.runs)}`],
    [`${dim('navigation links on screen:')} ${visitor.navigation ?? ''}`],
  ], onBeat(S, part('refused', 0, 0.3)), `${at(110, 600, 780)};font-size:22px`, { every: S.BEAT })}
  ${closeup('card-forbidden', `${at(990, 200, 820)}`, pop(S, onBeat(S, part('refused', 0, 0.68)), { tilt: 1 }))}
  </div>`, { before: 0.6 });

Film.scene('signout', (S) => `
  <div class="fill field--panel"><div class="grid-lines"></div>
  ${title(S, 'L2-041 AC3, AC4', 'Sign out,', 'and the door shuts.', 110, 150, 800)}
  ${closeup('account-section', `${at(110, 500, 840)}`, pop(S, onBeat(S, part('signout', 0, 0.15)), { tilt: -1 }))}
  ${terminal(S, 'after Sign out', [
    [`${dim('sessions on the server')} ${left.sessions?.before ?? ''} → ${ok(left.sessions?.after ?? '')}`],
    [`${dim('session cookie')} ${(left.cookies ?? []).some((c) => c.name === '.AspNetCore.Cookies') ? bad('kept') : ok('cleared')}`],
    [`${key('GET /admin/v1/me')}    ${status(left.me)}`],
    [`${key('GET /admin/v1/runs')}  ${status(left.runs)}`],
    [`${dim('Back:')} ${left.back?.shown ?? ''}`],
    [`  ${dim('notices on the card:')} ${ok(left.back?.notices ?? '')}`],
  ], onBeat(S, part('signout', 0, 0.45)), `${at(1000, 640, 800)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${closeup('card-signed-out', `${at(1060, 150, 700)}`, pop(S, onBeat(S, part('signout', 0, 0.4)), { tilt: 1, until: onBeat(S, part('signout', 0, 0.74)) }))}
  ${closeup('card-back', `${at(1060, 180, 700)}`, pop(S, onBeat(S, part('signout', 0, 0.74)), { tilt: -1 }))}
  </div>`);

Film.scene('widths', (S) => {
  const shots = [['-xs', 390, 780], ['-m', 768, 1024], ['-l', 1024, 768], ['', 1440, 900]].map(([s, width, height]) => ({ src: `shots/sign-in${s}.png`, width, height }));
  const grown = part('widths', 0, 0.8);
  return `
  <div class="fill field--white" ${zoomOut(S, 960, 600)}>
  <h1 class="headline headline--sm" style="position:absolute;left:0;right:0;top:64px;text-align:center">${S.words(S.beat(1), 'One card,', { accent: 'every width.' })}</h1>
  ${S.grow(shots, (t) => 3 * ease.inOut(prog(t, S.beat(3), Math.max(1, grown - S.beat(3)))), { height: 780, style: 'position:absolute;left:0;right:0;top:220px' })}
  </div>`;
}, { after: 0.7 });

Film.scene('proof', (S) => `
  <div class="fill field--ink" ${zoomIn(S)}><div class="grid-lines"></div>
  ${terminal(S, 'every check, on this machine', [
    prompt('dotnet test'),
    [`  ${ok('1031 passed')}`],
    prompt('npm test'),
    [`  ${ok('617 passed')}`],
  ], 0.1, `${at(80, 250, 620)};font-size:22px`, { every: S.BEAT * 0.5 })}
  ${title(S, 'What the tests prove', 'Staff in,', 'others out.', 780, 110, 1080)}
  <div style="${at(780, 470, 1040)}">
    ${fact(S, 1, onBeat(S, part('proof', 0, 0.2)), 'The provider is sent a code challenge (S256), a state and a nonce')}
    ${fact(S, 2, onBeat(S, part('proof', 0, 0.4)), 'The cookie is HttpOnly, Secure, SameSite=Lax; after sign-out the old one gets 401')}
    ${fact(S, 3, onBeat(S, part('proof', 0, 0.6)), 'Without the staff role: 403 not_staff; 60 idle minutes: 401 session_expired')}
  </div>
  </div>`, { before: 0.7 });

closing('close', { kicker: KICKER });

wipeInto('landed');
bug();

Film.start();
