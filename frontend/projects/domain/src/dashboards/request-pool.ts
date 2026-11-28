/** One task waiting for a place. */
interface Waiting {
  start(): void;
  signal: AbortSignal;
  drop(): void;
}

function aborted(): DOMException {
  return new DOMException('The card was destroyed before its request started.', 'AbortError');
}

/**
 * Runs at most `limit` tasks at once and queues the rest, first in, first out (L2-106 AC7). A
 * waiting task whose signal aborts (its card was destroyed) is dropped and never started; its
 * promise rejects with an `AbortError`.
 */
export class RequestPool {
  private running = 0;
  private readonly queue: Waiting[] = [];

  constructor(private readonly limit = 6) {}

  run<T>(task: () => Promise<T>, signal: AbortSignal): Promise<T> {
    if (signal.aborted) return Promise.reject(aborted());
    return new Promise<T>((resolve, reject) => {
      const waiting: Waiting = {
        signal,
        start: () => {
          signal.removeEventListener('abort', onAbort);
          this.running += 1;
          // The place is freed before the caller hears the answer, so the next task starts first.
          task()
            .finally(() => {
              this.running -= 1;
              this.next();
            })
            .then(resolve, reject);
        },
        drop: () => reject(aborted()),
      };
      const onAbort = () => {
        const index = this.queue.indexOf(waiting);
        if (index >= 0) {
          this.queue.splice(index, 1);
          waiting.drop();
        }
      };
      signal.addEventListener('abort', onAbort, { once: true });
      this.queue.push(waiting);
      this.next();
    });
  }

  /** Starts waiting tasks while there is a place. */
  private next(): void {
    while (this.running < this.limit && this.queue.length > 0) {
      this.queue.shift()?.start();
    }
  }
}
