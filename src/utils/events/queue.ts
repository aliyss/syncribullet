import { hashString } from '../helpers/hash';

const MAX_QUEUE_KEYS = 200;

const queues = new Map<string, Promise<void>>();

export function createEventQueueKey(configString: string): string {
  return hashString(configString);
}

export function enqueueEventTask(
  key: string,
  task: () => Promise<void>,
): Promise<void> {
  if (!queues.has(key) && queues.size >= MAX_QUEUE_KEYS) {
    const oldest = queues.keys().next().value;
    if (oldest) {
      queues.delete(oldest);
    }
  }
  const previous = queues.get(key) ?? Promise.resolve();
  const next = previous.catch(() => undefined).then(task);
  const settled = next.catch(() => undefined);
  queues.set(key, settled);
  void settled.then(() => {
    if (queues.get(key) === settled) {
      queues.delete(key);
    }
  });
  return next;
}
