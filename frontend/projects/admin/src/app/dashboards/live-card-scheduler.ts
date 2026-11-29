import { DestroyRef, inject, Injectable } from '@angular/core';
import { type LiveCadence, LiveSchedule } from '@kx/domain';
import { CollectionWatcher } from '../schedule/collection-watcher';

/**
 * When each card of the dashboard shown is read again (Live cards design, L2-107): the domain's
 * `LiveSchedule`, told when the tab is hidden or shown and when the shell's watcher sees a run end. Provided on the Dashboards screen, so its
 * timers and listener end with the visit (L2-111 AC3).
 */
@Injectable()
export class LiveCardScheduler {
  private readonly schedule = new LiveSchedule();

  constructor() {
    const visibility = (): void => this.schedule.setHidden(document.visibilityState === 'hidden');
    visibility();
    document.addEventListener('visibilitychange', visibility);
    const destroyRef = inject(DestroyRef);
    inject(CollectionWatcher).onEnd(() => this.schedule.runEnded(), destroyRef);
    destroyRef.onDestroy(() => {
      document.removeEventListener('visibilitychange', visibility);
      this.schedule.destroy();
    });
  }

  add(id: string, cadence: LiveCadence, read: () => Promise<unknown>, inView: boolean): void {
    this.schedule.add(id, cadence, read, inView);
  }

  setInView(id: string, inView: boolean): void {
    this.schedule.setInView(id, inView);
  }

  setPaused(id: string, paused: boolean): void {
    this.schedule.setPaused(id, paused);
  }

  remove(id: string): void {
    this.schedule.remove(id);
  }
}
