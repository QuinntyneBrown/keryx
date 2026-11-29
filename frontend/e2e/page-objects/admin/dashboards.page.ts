import type { Locator, Page } from '@playwright/test';

/**
 * The Dashboards screen (docs/mocks/pages/dashboards/): the page header with the dashboard's
 * name, the bento of cards, and the page's loading, error and not-found states. The locators are
 * the mocks' BEM classes, which the components library keeps.
 */
export class DashboardsPage {
  /** The Dashboards link in the primary navigation, and the link before it. */
  readonly navLink: Locator;
  readonly navLinks: Locator;
  readonly caption: Locator;
  readonly heading: Locator;
  readonly defaultBadge: Locator;
  readonly headerActions: Locator;
  readonly body: Locator;
  /** The visually hidden sentence a slow page announces. */
  readonly loadingStatus: Locator;
  /** The whole-page empty, error or not-found state. */
  readonly pageState: Locator;
  readonly pageStateTitle: Locator;
  readonly pageStateText: Locator;
  readonly pageStateReference: Locator;
  readonly pageStateActions: Locator;
  /** The bento grid, its items and the cards in them. */
  readonly bento: Locator;
  readonly items: Locator;
  readonly cards: Locator;
  readonly cardTitles: Locator;
  readonly cardSkeletons: Locator;
  readonly optionsButtons: Locator;
  /** "Add card" in the header, the empty state's "Add card", and the full dashboard's reason. */
  readonly addCard: Locator;
  readonly emptyAddCard: Locator;
  readonly addCardLimit: Locator;
  /** The header's "Saving…" / "Saved", and the conflict notice with its "Reload dashboard". */
  readonly saveStatus: Locator;
  readonly conflict: Locator;
  readonly conflictTitle: Locator;
  readonly conflictReload: Locator;
  /** The latest notification: its tone, title, sentence and action ("Undo", "Try again"). */
  readonly toast: Locator;
  /** The polite announcement of a layout change ("Next event is now wide"). */
  readonly announcement: Locator;
  /** "Edit layout" / "Done" (a toggle), its notice, and the cards' grips and resize corners. */
  readonly editLayout: Locator;
  readonly editNotice: Locator;
  readonly grips: Locator;
  readonly resizeCorners: Locator;
  readonly toastTitle: Locator;
  readonly toastText: Locator;
  readonly toastAction: Locator;
  /** The switcher (a menu button), its open menu, its dashboard choices and the one checked. */
  readonly switcher: Locator;
  readonly switcherMenu: Locator;
  readonly switcherChoices: Locator;
  readonly checkedDashboard: Locator;
  /** "More actions for <name>", its open menu and its items. */
  readonly more: Locator;
  readonly moreMenu: Locator;
  readonly moreItems: Locator;

  constructor(private readonly page: Page) {
    const navigation = page.getByRole('navigation', { name: 'Primary' });
    this.navLinks = navigation.locator('a.nav-link');
    this.navLink = navigation.locator('a.nav-link[href="/dashboards"]');
    this.caption = page.locator('main .page-header__text > .text-caption');
    this.heading = page.locator('main h1');
    this.defaultBadge = page.locator('main .page-header__heading .badge');
    this.headerActions = page.locator('main .page-header__actions > *');
    this.body = page.locator('main .page-body');
    this.loadingStatus = this.body.locator('.visually-hidden[role="status"]');
    this.pageState = page.locator('main .page-body .empty');
    this.pageStateTitle = this.pageState.locator('.empty__title');
    this.pageStateText = this.pageState.locator('.empty__text');
    this.pageStateReference = this.pageState.locator('.empty__ref');
    this.pageStateActions = this.pageState.locator('.empty__actions .btn');
    this.bento = page.locator('main .bento');
    this.items = this.bento.locator(':scope > .bento__item');
    this.cards = this.items.locator('section.dash-card');
    this.cardTitles = this.cards.locator('.dash-card__title');
    this.cardSkeletons = this.cards.locator('.dash-card__skeleton');
    this.optionsButtons = this.cards.locator('.dash-card__head .icon-btn');
    this.addCard = page.locator('main .page-header__actions .btn', { hasText: 'Add card' });
    this.emptyAddCard = this.pageState.locator('.empty__actions .btn', { hasText: 'Add card' });
    this.addCardLimit = page.locator('main #add-card-limit');
    this.saveStatus = page.locator('main .page-header__heading [role="status"]');
    this.conflict = this.body.locator('.alert--warning');
    this.conflictTitle = this.conflict.locator('.alert__title');
    this.conflictReload = this.conflict.locator('.alert__actions .btn');
    this.toast = page.locator('.toast-region .toast').last();
    this.toastTitle = this.toast.locator('.toast__title');
    this.toastText = this.toast.locator('.toast__text');
    this.toastAction = this.toast.locator('.toast__action');
    this.announcement = page.locator('main #layout-announcement');
    this.editLayout = page.locator('main .page-header__actions .btn[aria-pressed]');
    this.editNotice = this.body.locator('.alert--neutral');
    this.grips = this.cards.locator('.dash-card__grip');
    this.resizeCorners = this.cards.locator('.dash-card__resize');
    this.switcher = page.locator('main .page-header__actions .btn[aria-haspopup="menu"]');
    this.switcherMenu = page.getByRole('menu', { name: 'Your dashboards' });
    this.switcherChoices = this.switcherMenu.getByRole('menuitemradio');
    this.checkedDashboard = this.switcherMenu.locator(
      '[role="menuitemradio"][aria-checked="true"]',
    );
    this.more = page.locator('main .page-header__actions .icon-btn[aria-haspopup="menu"]');
    this.moreMenu = page.locator('.menu[aria-label^="More actions for"]');
    this.moreItems = this.moreMenu.getByRole('menuitem');
  }

  /** One of the More menu's items by its name ("Rename", "Delete dashboard"). */
  moreItem(name: string): Locator {
    return this.moreMenu.getByRole('menuitem', { name, exact: true });
  }

  /** One of the switcher's dashboards by its name ("My dashboard Default" for the default). */
  dashboardChoice(name: string): Locator {
    return this.switcherMenu.getByRole('menuitemradio', { name, exact: true });
  }

  /** An action of the switcher's menu, such as "New dashboard". */
  switcherAction(name: string): Locator {
    return this.switcherMenu.getByRole('menuitem', { name, exact: true });
  }

  /** The name of the element that has focus, as assistive technology reads it. */
  focusedName(): Promise<string> {
    return this.page.evaluate(() => {
      const element = document.activeElement;
      return element?.getAttribute('aria-label') ?? element?.textContent?.trim() ?? '';
    });
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  async press(key: string): Promise<void> {
    await this.page.keyboard.press(key);
  }

  /** The text of the element that has focus, and whether it is a card's heading. */
  focusedText(): Promise<string> {
    return this.page.evaluate(() => document.activeElement?.textContent?.trim() ?? '');
  }

  focusedIsCardHeading(): Promise<boolean> {
    return this.page.evaluate(
      () => document.activeElement?.matches('section.dash-card h2.dash-card__title') ?? false,
    );
  }

  /** The card named `title`, a region named by its heading. */
  card(title: string): Locator {
    return this.page.getByRole('region', { name: title, exact: true });
  }

  /** Turns the mouse wheel over the middle of the card named `title`, as far as `pixels` down. */
  async wheelOver(title: string, pixels: number): Promise<void> {
    const box = await this.card(title).boundingBox();
    if (!box) throw new Error(`The card ${title} is not on screen.`);
    await this.page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await this.page.mouse.wheel(0, pixels);
  }

  /** Whether `part` lies wholly inside the visible body of the card named `title`. */
  async shownWhole(title: string, part: Locator): Promise<boolean> {
    const body = await this.card(title).locator('.dash-card__body').boundingBox();
    const box = await part.boundingBox();
    if (!body || !box) return false;
    return box.y >= body.y - 0.5 && box.y + box.height <= body.y + body.height + 0.5;
  }

  async open(path = '/dashboards'): Promise<void> {
    await this.page.goto(path);
  }

  path(): string {
    return new URL(this.page.url()).pathname;
  }

  title(): Promise<string> {
    return this.page.title();
  }

  /** A card's options button, the open menu's items, and one item by its name. */
  cardOptions(title: string): Locator {
    return this.card(title).locator('.dash-card__head .icon-btn');
  }

  readonly menuItems = (): Locator => this.page.locator('.menu .menu__item');

  menuItem(name: string): Locator {
    return this.page.locator('.menu').getByRole('menuitem', { name, exact: true });
  }

  /** The open menu's size choices, the one checked, and one by its name. */
  sizeChoices(): Locator {
    return this.page.locator('.menu .menu__item[role="menuitemradio"]');
  }

  checkedSize(): Locator {
    return this.page.locator('.menu .menu__item[role="menuitemradio"][aria-checked="true"]');
  }

  sizeChoice(name: string): Locator {
    return this.page.locator('.menu').getByRole('menuitemradio', { name, exact: true });
  }

  /** The bento cell holding a card, which carries its size while a resize corner is dragged. */
  item(title: string): Locator {
    return this.items.filter({ has: this.card(title) });
  }

  /**
   * Drags a card by its grip and drops it on the middle of another card, in small steps as a
   * hand would.
   */
  async dragOnto(title: string, onto: string): Promise<void> {
    const from = await this.middle(this.card(title).locator('.dash-card__grip'));
    const to = await this.middle(this.card(onto));
    await this.page.mouse.move(from.x, from.y);
    await this.page.mouse.down();
    await this.page.mouse.move(from.x + 10, from.y + 10, { steps: 2 });
    await this.page.mouse.move(to.x, to.y, { steps: 12 });
    await this.drawn();
    await this.page.mouse.move(to.x + 1, to.y + 1);
    await this.page.mouse.up();
  }

  /**
   * Presses a card's resize corner and moves it to a fraction of the card's width and height
   * from its top left, leaving the pointer down; `release` ends the drag.
   */
  async pullCorner(title: string, width: number, height: number): Promise<void> {
    const corner = await this.middle(this.card(title).locator('.dash-card__resize'));
    const box = await this.card(title).boundingBox();
    if (!box) throw new Error(`The card "${title}" is not on the screen.`);
    await this.page.mouse.move(corner.x, corner.y);
    await this.page.mouse.down();
    await this.page.mouse.move(box.x + box.width * width, box.y + box.height * height, {
      steps: 8,
    });
  }

  async release(): Promise<void> {
    await this.page.mouse.up();
  }

  private async middle(locator: Locator): Promise<{ x: number; y: number }> {
    const box = await locator.boundingBox();
    if (!box) throw new Error('The element to drag is not on the screen.');
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  }

  /**
   * Waits two animation frames, so whatever the last key or click changed has been drawn: a
   * state that must stay as it was is read only after the screen had its chance to change.
   */
  async drawn(): Promise<void> {
    await this.page.evaluate(
      () =>
        new Promise<void>((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
        ),
    );
  }

  /** Whether a card's body holds more than it shows: content cut off at its foot. */
  overflows(title: string): Promise<boolean> {
    return this.card(title)
      .locator('.dash-card__body')
      .evaluate((body) => body.scrollHeight > body.clientHeight + 1);
  }

  /** The action a card's state offers, such as a removed source's "Configure card". */
  cardAction(title: string): Locator {
    return this.card(title).locator('.dash-card__state .btn');
  }

  /** The card's state title ("No failing sources", "This card didn’t load") and its sentence. */
  cardState(title: string): Locator {
    return this.card(title).locator('.dash-card__state-title');
  }

  cardStateText(title: string): Locator {
    return this.card(title).locator('.dash-card__state .dash-card__meta');
  }

  /** A metric card's number, its window and its change. */
  metricValue(title: string): Locator {
    return this.card(title).locator('.dash-card__value');
  }

  metricWindow(title: string): Locator {
    return this.card(title).locator('.dash-card__value + .dash-card__meta');
  }

  metricChange(title: string): Locator {
    return this.card(title).locator('.dash-card__change');
  }

  /** A latest-event card's parts. */
  eventCard(title: string) {
    const card = this.card(title);
    return {
      category: card.locator('.dash-card__body .cluster .badge'),
      region: card.locator('.dash-card__body .cluster .dash-card__meta'),
      title: card.locator('.dash-card__event-title'),
      facts: card.locator('.dash-card__fact dd'),
      organization: card.locator('.dash-card__foot .text-caption'),
      firstSeen: card.locator('.dash-card__foot .dash-card__meta'),
      link: card.locator('.dash-card__foot a.dash-card__link'),
    };
  }

  /**
   * A list card's parts (upcoming events, latest articles, a source's feed): its items in order,
   * each title (a link when its source is http(s)), each meta line, and each status badge.
   */
  listCard(title: string) {
    const card = this.card(title);
    const items = card.locator('.dash-card__items > .dash-card__item');
    return {
      list: card.locator('.dash-card__items'),
      items,
      titles: items.locator('.dash-card__item-title'),
      links: items.locator('a.dash-card__item-title'),
      metas: items.locator('.dash-card__item-meta'),
      badges: items.locator('.dash-card__item-meta .badge'),
    };
  }

  /**
   * A failing-sources card's issue cards: each link to its run, each link to its source (its site,
   * or Sources for a source with none), severity word, title, source and when.
   */
  issueCards(title: string) {
    const cards = this.card(title).locator('.issue-card');
    return {
      cards,
      links: this.card(title).locator('a.issue-card, a.issue-card__main'),
      siteLinks: cards.locator('a.issue-card__site'),
      severityWords: cards.locator('.issue-card__body > .visually-hidden'),
      titles: cards.locator('.issue-card__title'),
      sources: cards.locator('.issue-card__source'),
      metas: cards.locator('.issue-card__meta'),
    };
  }

  /** A collection card's run: its tone, eyebrow, headline, meta, next run and progress. */
  runCard(title: string) {
    const run = this.card(title).locator('.dash-card__run');
    return {
      icon: run.locator('.dash-card__run-icon'),
      eyebrow: run.locator('.dash-card__eyebrow'),
      headline: run.locator('.dash-card__eyebrow + .text-h3'),
      meta: run.locator('.dash-card__eyebrow ~ .dash-card__meta'),
      reference: run.locator('.mono'),
      next: run.locator('.dash-card__run-next'),
      progress: this.card(title).getByRole('progressbar'),
    };
  }

  /**
   * A live collection card's parts: its "Live" mark, its caption (with the run's id while one
   * runs), its list and each item's time, title (a link when its source is http(s)) and meta line.
   */
  liveFeed(title: string) {
    const card = this.card(title);
    const items = card.locator('.dash-card__feed > .dash-card__feed-item');
    return {
      live: card.locator('.dash-card__head .dash-card__live'),
      caption: card.locator('.dash-card__body > .dash-card__meta'),
      run: card.locator('.dash-card__body > .dash-card__meta .mono'),
      list: card.locator('.dash-card__feed'),
      items,
      times: items.locator('.dash-card__time'),
      titles: items.locator('.dash-card__item-title'),
      links: items.locator('a.dash-card__item-title'),
      metas: items.locator('.dash-card__item-meta'),
    };
  }

  /** A live card's "Pause live updates", which reads "Resume live updates" while paused. */
  pause(title: string): Locator {
    return this.card(title).getByRole('button', { name: /^(Pause|Resume) live updates$/ });
  }

  /** Scrolls the page back to its top, as a person scrolls away from the cards below. */
  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  /** Hides or shows the tab, as a person switches away from it and back. */
  async setTabHidden(hidden: boolean): Promise<void> {
    await this.page.evaluate((hide) => {
      Object.defineProperty(document, 'visibilityState', {
        configurable: true,
        get: () => (hide ? 'hidden' : 'visible'),
      });
      document.dispatchEvent(new Event('visibilitychange'));
    }, hidden);
  }

  /** Scrolls a card into view, as a person scrolls to it; a card loads when it is seen. */
  async reveal(title: string): Promise<void> {
    await this.card(title).scrollIntoViewIfNeeded();
  }

  /** A card's skeleton, its own "Try again", and the section that is busy while it loads. */
  cardSkeleton(title: string): Locator {
    return this.card(title).locator('.dash-card__skeleton');
  }

  cardRetry(title: string): Locator {
    return this.card(title).locator('.dash-card__state .btn');
  }

  /**
   * Records, from the first paint, whether any card skeleton is ever drawn: call before `open`.
   * A skeleton that came and went before an assertion could look is still caught.
   */
  async recordSkeletons(): Promise<void> {
    await this.page.addInitScript(() => {
      const seen = { skeleton: false };
      (window as unknown as { kxSkeletons: typeof seen }).kxSkeletons = seen;
      new MutationObserver(() => {
        if (document.querySelector('.dash-card__skeleton')) seen.skeleton = true;
      }).observe(document, { childList: true, subtree: true });
    });
  }

  sawSkeleton(): Promise<boolean> {
    return this.page.evaluate(
      () => (window as unknown as { kxSkeletons: { skeleton: boolean } }).kxSkeletons.skeleton,
    );
  }

  /** Scrolls the page to its end, as a person scrolls to the cards below. */
  async scrollToEnd(): Promise<void> {
    await this.page.mouse.wheel(0, 10_000);
  }

  /**
   * The page's heap after a full garbage collection (Chromium's DevTools protocol), for the
   * on-request heap sweep: V8's used size; the JavaScript objects alone, without compiled code
   * and the browser's native records (which grow as V8 warms up and as DevTools logs the
   * fixture's requests); the detached DOM nodes; and how many objects each named class has.
   */
  async heapAfterCollection(classes: readonly string[] = []): Promise<{
    used: number;
    objects: number;
    detached: number;
    instances: Record<string, number>;
  }> {
    const session = await this.page.context().newCDPSession(this.page);
    try {
      await session.send('HeapProfiler.collectGarbage');
      await session.send('HeapProfiler.collectGarbage');
      const { usedSize } = await session.send('Runtime.getHeapUsage');
      let chunks = '';
      session.on('HeapProfiler.addHeapSnapshotChunk', (event) => (chunks += event.chunk));
      await session.send('HeapProfiler.takeHeapSnapshot', { reportProgress: false });
      const snapshot = JSON.parse(chunks) as {
        snapshot: { meta: { node_fields: string[]; node_types: [string[]] } };
        nodes: number[];
        strings: string[];
      };
      const fields = snapshot.snapshot.meta.node_fields;
      const types = snapshot.snapshot.meta.node_types[0];
      const [type, name, size] = ['type', 'name', 'self_size'].map((field) =>
        fields.indexOf(field),
      );
      const instances: Record<string, number> = Object.fromEntries(classes.map((c) => [c, 0]));
      let objects = 0;
      let detached = 0;
      for (let node = 0; node < snapshot.nodes.length; node += fields.length) {
        const kind = types[snapshot.nodes[node + type]];
        const label = snapshot.strings[snapshot.nodes[node + name]];
        if (label.startsWith('Detached ')) detached += 1;
        if (kind === 'code' || kind === 'native' || kind === 'hidden') continue;
        objects += snapshot.nodes[node + size];
        if (kind === 'object' && label in instances) instances[label] += 1;
      }
      return { used: usedSize, objects, detached, instances };
    } finally {
      await session.detach();
    }
  }

  /** How many columns the bento lays its cards in. */
  columns(): Promise<number> {
    return this.bento.evaluate(
      (grid) => getComputedStyle(grid).gridTemplateColumns.split(' ').length,
    );
  }

  /** Whether the page scrolls sideways. */
  scrollsSideways(): Promise<boolean> {
    return this.page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  }

  /** Each item's size, in the order of the page. */
  sizes(): Promise<(string | null)[]> {
    return this.items.evaluateAll((items) => items.map((item) => item.getAttribute('data-size')));
  }
}
