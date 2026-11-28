import { Injectable } from '@angular/core';
import { RequestPool } from '@kx/domain';

/**
 * The dashboard's card-data requests, at most 6 at once, the rest first in, first out (L2-106
 * AC7). Provided on the Dashboards screen, so it ends with the visit; a card destroyed before its
 * request starts is dropped.
 */
@Injectable()
export class CardDataPool {
  private readonly pool = new RequestPool(6);

  run<T>(task: () => Promise<T>, signal: AbortSignal): Promise<T> {
    return this.pool.run(task, signal);
  }
}
