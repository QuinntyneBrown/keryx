import { mkdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Download, type Response } from '@playwright/test';
import { ArticlesPage } from '../../../frontend/e2e/page-objects/admin/articles.page';
import { addSource, collect, detail, fact, frame, shot, signIn, stage, type Size } from '../../../tools/video-record/shots';

// Journey 22 · Staff exports articles. Everything here is the real admin app on a recording
// stage: the articles are what the worker collected from the stage's stand-in sites
// (tools/video-record/stage/world.mjs), and each CSV file is the one the API streamed and the
// browser saved. Sources, one added item and one collection are set up off camera; filtering
// and "Export CSV" are done through the screen.
const SITES = ['redeemedrun.example', 'templefit.example', 'covenantcycling.example', 'shepherdstable.example', 'faithfitnessweekly.example',
  'tcsn.example', 'stbrendans.example', 'harvesthoops.example', 'lakeshorewellness.example'];
// A title a spreadsheet would run as a formula, published by a site as any title is (L2-054 AC4).
const FORMULA = '=HYPERLINK("https://example.com","click")';
// The saved files go to scratch, not into the film's folder.
const SAVED = path.resolve(process.env['KERYX_VIDEO_DIR'] ?? '.', '..', '..', '..', '.cache', 'film-22');

/** Reads RFC 4180 text: quoted fields, doubled quotes, CRLF between records. */
function parse(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\r' && text[i + 1] === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; i++; }
    else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows;
}

test('journey 22: staff exports articles', async ({ page }) => {
  const articles = new ArticlesPage(page);
  const text = (value: string) => value.replace(/\s+/g, ' ').trim();
  mkdirSync(SAVED, { recursive: true });

  const sent: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.pathname === '/admin/v1/articles/export') sent.push(`${request.method()} ${url.pathname}${url.search}`);
  });
  const listing = (has: (query: URLSearchParams) => boolean) =>
    page.waitForResponse((response) => {
      const url = new URL(response.url());
      return url.pathname === '/admin/v1/articles' && has(url.searchParams);
    });
  const shown = async (answer: Response) => {
    const body = (await answer.json()) as { total: number; items: { title: string }[] };
    await expect(articles.rows).toHaveCount(body.items.length);
    return body.total;
  };

  /** Presses Export CSV, catches the browser's download, saves it under scratch and reads it. */
  const exportNow = async (name: string) => {
    const from = sent.length;
    const [download, answer] = await Promise.all([
      page.waitForEvent('download') as Promise<Download>,
      page.waitForResponse((response) => new URL(response.url()).pathname === '/admin/v1/articles/export'),
      articles.exportCsv.click(),
    ]);
    await expect(articles.toasts.filter({ hasText: 'Export started' }).last()).toBeVisible();
    const file = path.join(SAVED, `${name}-${download.suggestedFilename()}`);
    await download.saveAs(file);
    const raw = readFileSync(file, 'utf8');
    const rows = parse(raw);
    return {
      request: sent.slice(from),
      status: answer.status(),
      contentType: answer.headers()['content-type'],
      disposition: answer.headers()['content-disposition'],
      suggested: download.suggestedFilename(),
      bytes: Buffer.byteLength(raw),
      lines: raw.split('\r\n').filter(Boolean),
      header: rows[0],
      rows: rows.length - 1,
      parsed: rows.slice(1),
    };
  };

  // ── Off camera: nine sources, one item with a formula for a title, one collection ──────────
  await frame(page, 'XL');
  await signIn(page, 'staff', '/sources');
  await stage.site('redeemedrun.example', { addItem: { slug: 'formula-title', hours: 1, title: FORMULA,
    summary: 'A Toronto church running club: a fitness run for the whole congregation, faith and running together every Saturday.' } });
  for (const host of SITES) await addSource(page, host);
  const run = await collect(page);
  fact('run', Object.fromEntries(['outcome', 'added', 'duplicates', 'held', 'off_topic', 'rejected', 'sources_ok', 'sources_failed'].map((k) => [k, run[k]])));
  fact('today', { utc: new Date().toISOString(), toronto: new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Toronto', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date()) });

  // ── The list, every article ─────────────────────────────────────────────────────────────────
  const [first] = await Promise.all([listing(() => true), articles.open()]);
  const all = await shown(first);
  await shot(page, 'list');
  await detail(page.locator('main header.page-header'), 'header', 12);
  fact('list', { total: all, tabs: (await articles.tabs.allInnerTexts()).map(text), range: text(await articles.range.innerText()),
    button: text(await articles.exportCsv.innerText()) });

  // ── Filter through the screen: Published, then Toronto ─────────────────────────────────────
  const published = await shown((await Promise.all([listing((q) => q.get('status') === 'published'), articles.tab('Published').click()]))[0]);
  const toronto = await shown((await Promise.all([listing((q) => q.get('status') === 'published' && q.get('region') === 'toronto'),
    articles.region.selectOption({ label: 'Toronto' })]))[0]);
  await shot(page, 'filtered');
  await detail(page.locator('main .toolbar'), 'toolbar', 12);
  await detail(articles.tabList, 'tabs', 12);
  fact('filtered', { published, toronto, query: new URL(page.url()).search, range: text(await articles.range.innerText()),
    titles: (await articles.rows.locator('.table__title').allInnerTexts()).map(text) });

  // The formula title, in the filtered list: shown as text.
  const formulaRow = articles.rows.filter({ hasText: 'HYPERLINK' });
  await expect(formulaRow).toHaveCount(1);
  await detail(formulaRow, 'row-formula', 10);
  fact('formulaOnScreen', { title: text(await formulaRow.locator('.table__title').innerText()),
    status: text(await formulaRow.locator('td.from-lg .badge').innerText()), links: await formulaRow.locator('.table__title a[href^="http"]').count() });

  // ── Export CSV: the notification, and the file the browser saved ───────────────────────────
  const one = await exportNow('filtered');
  await shot(page, 'export-started');
  const started = articles.toasts.filter({ hasText: 'Export started' }).last();
  await detail(started, 'toast-started', 12);
  fact('toast', { title: text(await started.locator('.toast__title').innerText()), text: text(await started.locator('.toast__text').innerText()),
    tone: (await started.getAttribute('class'))?.match(/toast--\w+/)?.[0] });
  const { parsed: oneRows, ...oneFacts } = one;
  fact('filteredCsv', { ...oneFacts, titles: oneRows.map((row) => row[1]), regions: [...new Set(oneRows.map((row) => row[4]))], statuses: [...new Set(oneRows.map((row) => row[6]))],
    sameAsList: oneRows.length === toronto });

  // ── Again with no filter: every row ────────────────────────────────────────────────────────
  for (const toast of await articles.toasts.locator('.toast__close, [aria-label="Dismiss"]').all()) await toast.click().catch(() => undefined);
  await shown((await Promise.all([listing((q) => !q.has('status') && !q.has('region')), articles.open()]))[0]);
  await expect(articles.tab('All')).toHaveAttribute('aria-selected', 'true');
  const two = await exportNow('all');
  await shot(page, 'export-all');
  const startedAll = articles.toasts.filter({ hasText: 'Export started' }).last();
  await detail(startedAll, 'toast-all', 12);
  fact('toastAll', { title: text(await startedAll.locator('.toast__title').innerText()), text: text(await startedAll.locator('.toast__text').innerText()) });
  const { parsed: twoRows, ...twoFacts } = two;
  const formula = twoRows.find((row) => row[1].includes('HYPERLINK'));
  fact('allCsv', { ...twoFacts, lines: two.lines.slice(0, 6), sameAsList: twoRows.length === all,
    statuses: Object.fromEntries([...new Set(twoRows.map((row) => row[6]))].map((s) => [s, twoRows.filter((row) => row[6] === s).length])) });
  fact('formulaCsv', { line: two.lines.find((line) => line.includes('HYPERLINK')), title: formula?.[1], startsWithQuote: formula?.[1].startsWith("'"), cells: formula?.length });

  // ── One screen at four widths ──────────────────────────────────────────────────────────────
  for (const size of ['XS', 'M', 'L', 'XL'] as Size[]) {
    await frame(page, size);
    await articles.open('?status=published&region=toronto');
    await expect(articles.rows).toHaveCount(Math.min(10, toronto));
    await shot(page, `filtered-${size.toLowerCase()}`);
    fact(`width${size}`, { scrollWidth: await page.evaluate(() => document.documentElement.scrollWidth), exportVisible: await articles.exportCsv.isVisible() });
  }
});
