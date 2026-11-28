import { RequestPool } from '../public-api';

/** A task the test settles by hand, recording when it started. */
function deferred() {
  let resolve: (value: string) => void = () => undefined;
  const promise = new Promise<string>((done) => (resolve = done));
  return { promise, resolve };
}

describe('RequestPool', () => {
  it('runs at most its limit at once, and starts the next first in, first out', async () => {
    const pool = new RequestPool(2);
    const started: number[] = [];
    const tasks = [0, 1, 2, 3].map(() => deferred());
    const runs = tasks.map((task, index) =>
      pool.run(() => {
        started.push(index);
        return task.promise;
      }, new AbortController().signal),
    );

    expect(started).toEqual([0, 1]);
    tasks[1].resolve('one');
    await runs[1];
    expect(started).toEqual([0, 1, 2]);
    tasks[0].resolve('zero');
    await runs[0];
    expect(started).toEqual([0, 1, 2, 3]);
    tasks[2].resolve('two');
    tasks[3].resolve('three');
    expect(await Promise.all(runs)).toEqual(['zero', 'one', 'two', 'three']);
  });

  it('frees a place when a task fails', async () => {
    const pool = new RequestPool(1);
    const started: string[] = [];
    const failing = pool.run(() => {
      started.push('failing');
      return Promise.reject(new Error('503'));
    }, new AbortController().signal);
    const next = pool.run(() => {
      started.push('next');
      return Promise.resolve('ok');
    }, new AbortController().signal);

    await expect(failing).rejects.toThrow('503');
    expect(await next).toBe('ok');
    expect(started).toEqual(['failing', 'next']);
  });

  it('drops a waiting task whose card has gone, and never starts it', async () => {
    const pool = new RequestPool(1);
    const first = deferred();
    const gone = new AbortController();
    const started: string[] = [];
    const running = pool.run(() => {
      started.push('first');
      return first.promise;
    }, new AbortController().signal);
    const dropped = pool.run(() => {
      started.push('gone');
      return Promise.resolve('never');
    }, gone.signal);
    const last = pool.run(() => {
      started.push('last');
      return Promise.resolve('last');
    }, new AbortController().signal);

    gone.abort();
    await expect(dropped).rejects.toMatchObject({ name: 'AbortError' });
    first.resolve('first');
    expect(await running).toBe('first');
    expect(await last).toBe('last');
    expect(started).toEqual(['first', 'last']);
  });

  it('refuses a task whose card has already gone', async () => {
    const pool = new RequestPool(6);
    const gone = new AbortController();
    gone.abort();

    await expect(pool.run(() => Promise.resolve('never'), gone.signal)).rejects.toMatchObject({
      name: 'AbortError',
    });
  });
});
