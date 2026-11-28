import type { Locator, Page } from '@playwright/test';

/**
 * Articles (docs/mocks/pages/articles/): the status tabs with their counts, the table of one
 * server page, newest collected first, and the range and pager under it. The locators are the
 * design system's BEM classes, which the mocks and the components library share.
 */
export class ArticlesPage {
  readonly heading: Locator;
  readonly description: Locator;
  readonly navLink: Locator;
  readonly tabList: Locator;
  readonly tabs: Locator;
  readonly panel: Locator;
  readonly table: Locator;
  readonly caption: Locator;
  readonly columns: Locator;
  readonly rows: Locator;
  readonly range: Locator;
  readonly pagination: Locator;
  readonly previous: Locator;
  readonly next: Locator;
  readonly search: Locator;
  readonly region: Locator;
  readonly category: Locator;
  readonly empty: Locator;
  readonly emptyTitle: Locator;
  readonly emptyText: Locator;
  readonly clearSearch: Locator;
  readonly detail: Locator;
  readonly panelId: Locator;
  readonly panelClose: Locator;
  readonly panelStatus: Locator;
  readonly panelTitle: Locator;
  readonly panelSummary: Locator;
  readonly panelLink: Locator;
  readonly panelTerms: Locator;
  readonly panelValues: Locator;
  readonly panelTags: Locator;
  readonly panelAlert: Locator;
  readonly toasts: Locator;
  readonly toast: Locator;
  readonly toastTitle: Locator;
  readonly toastText: Locator;
  readonly exportCsv: Locator;
  /** Below 1024 px the panel opens in a modal dialog over the screen. */
  readonly dialog: Locator;
  readonly skeletonRows: Locator;
  readonly loadingStatus: Locator;
  readonly state: Locator;
  readonly stateTitle: Locator;
  readonly stateText: Locator;
  readonly stateReference: Locator;
  readonly stateActions: Locator;
  readonly toastAction: Locator;
  readonly panelActions: Locator;
  readonly publish: Locator;
  readonly hide: Locator;

  constructor(private readonly page: Page) {
    const header = page.locator('main header.page-header');
    this.heading = header.locator('h1');
    this.description = header.locator('.page-header__description');
    this.navLink = page
      .getByRole('navigation', { name: 'Primary' })
      .locator('a.nav-link', { hasText: 'Articles' });
    this.tabList = page.locator('main .tabs[role="tablist"]');
    this.tabs = this.tabList.locator('.tab');
    this.panel = page.locator('main [role="tabpanel"]');
    this.table = page.locator('main table.table');
    this.caption = this.table.locator('caption');
    this.columns = this.table.locator('thead th');
    this.rows = this.table.locator('tbody tr');
    this.range = page.locator('main .table-footer p');
    this.pagination = page.locator('main nav.pagination');
    this.previous = this.pagination.locator('.btn', { hasText: 'Previous' });
    this.next = this.pagination.locator('.btn', { hasText: 'Next' });
    const toolbar = page.locator('main .toolbar');
    this.search = toolbar.locator('.search input[type="search"]');
    this.region = toolbar.locator('select#filter-region');
    this.category = toolbar.locator('select#filter-category');
    this.empty = this.panel.locator('.empty');
    this.emptyTitle = this.empty.locator('.empty__title');
    this.emptyText = this.empty.locator('.empty__text');
    this.clearSearch = this.empty.locator('.empty__actions .btn');
    this.detail = page.locator('aside.detail-panel');
    this.panelId = this.detail.locator('.detail-panel__head .mono');
    this.panelClose = this.detail.locator('.detail-panel__head .icon-btn');
    this.panelStatus = this.detail.locator('.detail-panel__body .badge').first();
    this.panelTitle = this.detail.locator('.detail-panel__title');
    this.panelSummary = this.detail.locator('.detail-panel__summary');
    this.panelLink = this.detail.locator('.detail-panel__link');
    this.panelTerms = this.detail.locator('.dl dt');
    this.panelValues = this.detail.locator('.dl dd');
    this.panelTags = this.detail.locator('.dl dd .badge');
    this.panelAlert = this.detail.locator('.alert');
    this.toasts = page.locator('.toast-region .toast');
    // The newest: an export's outcome stacks under "Export started".
    this.toast = this.toasts.last();
    this.toastTitle = this.toast.locator('.toast__title');
    this.toastText = this.toast.locator('.toast__text');
    this.exportCsv = header.getByRole('button', { name: 'Export CSV' });
    this.dialog = page.getByRole('dialog');
    this.skeletonRows = this.rows.filter({ has: page.locator('.skeleton') });
    this.loadingStatus = this.panel.locator('[role="status"].visually-hidden');
    this.state = page.locator('main .page-body > .empty, main kx-page-body .empty').first();
    this.stateTitle = page.locator('main .empty__title');
    this.stateText = page.locator('main .empty__text');
    this.stateReference = page.locator('main .empty__ref');
    this.stateActions = page.locator('main .empty__actions .btn');
    this.toastAction = this.toast.locator('.toast__action');
    this.panelActions = this.detail.locator('.detail-panel__foot .btn');
    this.publish = this.panelActions.filter({ hasText: 'Publish' });
    this.hide = this.panelActions.filter({ hasText: 'Hide from API' });
  }

  /** Counts the object URLs the page creates and revokes, from before it loads. */
  async watchObjectUrls(): Promise<void> {
    await this.page.addInitScript(() => {
      const counts = { created: 0, revoked: 0 };
      (window as unknown as { kxObjectUrls: typeof counts }).kxObjectUrls = counts;
      const create = URL.createObjectURL.bind(URL);
      const revoke = URL.revokeObjectURL.bind(URL);
      URL.createObjectURL = (object) => {
        counts.created += 1;
        return create(object);
      };
      URL.revokeObjectURL = (url) => {
        counts.revoked += 1;
        revoke(url);
      };
    });
  }

  objectUrls(): Promise<{ created: number; revoked: number }> {
    return this.page.evaluate(
      () =>
        (window as unknown as { kxObjectUrls: { created: number; revoked: number } }).kxObjectUrls,
    );
  }

  async open(query = ''): Promise<void> {
    await this.page.goto(`/articles${query}`);
    await this.heading.waitFor();
  }

  tab(name: string): Locator {
    return this.tabList.getByRole('tab', { name });
  }

  /** The cells of a row: its title, "organization · age", category, region, relevance and status. */
  row(index: number) {
    const row = this.rows.nth(index);
    return {
      title: row.locator('.table__title'),
      sub: row.locator('.table__sub').first(),
      context: row.locator('.table__context'),
      category: row.locator('td').nth(1),
      region: row.locator('td').nth(2),
      relevance: row.locator('td.from-lg .meter__value'),
      meter: row.locator('td.from-lg .meter'),
      fill: row.locator('td.from-lg .meter__fill'),
      status: row.locator('td.from-lg .badge'),
    };
  }

  /**
   * Sends each key to whatever has focus, all in one task, so no navigation completes between
   * them: as when keys are pressed faster than the list loads.
   */
  async pressKeysAtOnce(keys: readonly string[]): Promise<void> {
    await this.page.evaluate((all) => {
      for (const key of all) {
        document.activeElement?.dispatchEvent(
          new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true }),
        );
      }
    }, keys);
  }

  query(): URLSearchParams {
    return new URL(this.page.url()).searchParams;
  }

  /** The column headings shown now, in order. */
  async visibleColumns(): Promise<string[]> {
    return this.columns.evaluateAll((heads) =>
      heads.filter((th) => th.getClientRects().length > 0).map((th) => th.textContent!.trim()),
    );
  }

  /** The words of an element's text that the layout splits across lines. */
  async brokenWords(text: Locator): Promise<string[]> {
    return text.evaluate((element) => {
      const node = element.firstChild!;
      const content = node.textContent!;
      const broken: string[] = [];
      for (const match of content.matchAll(/\S+/g)) {
        const range = document.createRange();
        range.setStart(node, match.index);
        range.setEnd(node, match.index + match[0].length);
        const tops = new Set([...range.getClientRects()].map((rect) => Math.round(rect.top)));
        if (tops.size > 1) broken.push(match[0]);
      }
      return broken;
    });
  }

  /** How far the page reaches past the viewport's width, in pixels (0 when it fits). */
  async pageOverflow(): Promise<number> {
    return this.page.evaluate(() =>
      Math.max(0, document.documentElement.scrollWidth - document.documentElement.clientWidth),
    );
  }

  /** How far the table reaches past its wrapper's visible width, in pixels (0 when it fits). */
  async tableOverflow(): Promise<number> {
    return this.table.evaluate((table) => {
      const wrap = table.parentElement!;
      return Math.max(0, wrap.scrollWidth - wrap.clientWidth);
    });
  }

  /** Clicks a panel action twice in one task, faster than the screen can disable it. */
  async doubleActivate(action: Locator): Promise<void> {
    await action.evaluate((button: HTMLElement) => {
      button.click();
      button.click();
    });
  }
}
