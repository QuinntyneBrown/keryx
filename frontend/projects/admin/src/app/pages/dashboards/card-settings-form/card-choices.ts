import { DestroyRef, inject, Injectable, signal } from '@angular/core';
import { DASHBOARDS_API, type Region } from '@kx/api';
import type { CardSourceOption } from './card-settings-form';

/**
 * What the settings form offers beyond the catalogue's own values (Card catalogue and data
 * design): the regions, read when the dialog opens, and the sources, read the first time a source
 * feed is shown. Provided on the dialog, so its reads end with it.
 */
@Injectable()
export class CardChoices {
  private readonly api = inject(DASHBOARDS_API);
  private readonly abort = new AbortController();
  private sourcesRead = false;

  readonly regions = signal<readonly Region[]>([]);
  readonly sources = signal<readonly CardSourceOption[]>([]);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.abort.abort());
    this.api.regions(this.abort.signal).then(
      (regions) => this.regions.set(regions),
      () => undefined,
    );
  }

  /** Reads the sources once; a failed read leaves none to choose. */
  readSources(): void {
    if (this.sourcesRead) return;
    this.sourcesRead = true;
    this.api.sources(this.abort.signal).then(
      (sources) =>
        this.sources.set(sources.map((source) => ({ value: source.id, label: source.name }))),
      () => undefined,
    );
  }
}
