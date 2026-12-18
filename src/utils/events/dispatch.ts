import { decryptCompressToUserConfigBuildMinifiedStrings } from '../config/build-receivers-from-url';
import type { UserConfigMap } from '../config/user-config';
import { resolveSyncReceivers } from '../receiver/resolve-sync';
import { parseAddonEvent } from './parse';
import { createEventQueueKey, enqueueEventTask } from './queue';

function isConfigRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export async function handleAddonEvent(input: {
  kind: 'player' | 'library';
  configString: string;
  encryptionKey: string;
  catchall: string;
}): Promise<{ status: 200 | 400; failures: number }> {
  let decrypted: ReturnType<
    typeof decryptCompressToUserConfigBuildMinifiedStrings
  >;
  try {
    decrypted = decryptCompressToUserConfigBuildMinifiedStrings(
      input.configString,
      input.encryptionKey,
    );
  } catch {
    return { status: 400, failures: 0 };
  }

  const configValue = Array.isArray(decrypted) ? decrypted[0] : decrypted;
  if (!isConfigRecord(configValue)) {
    return { status: 400, failures: 0 };
  }
  const userConfig = configValue as UserConfigMap;
  const event = parseAddonEvent(input.kind, input.catchall);
  if (!event) {
    return { status: 400, failures: 0 };
  }

  let entries;
  try {
    entries = await resolveSyncReceivers({
      userConfig,
      ids: { ids: event.ids, count: event.count },
      potentialType: event.type,
    });
  } catch {
    return { status: 200, failures: 1 };
  }

  const queueKey = createEventQueueKey(input.configString);
  const tasks = entries.map((entry) =>
    enqueueEventTask(
      `${queueKey}:${entry.receiver.receiverInfo.id}`,
      async () => {
        const receiverCatalogType =
          entry.receiver.receiverTypeReverseMapping[event.type];
        if (event.kind === 'player') {
          await entry.receiver.syncPlayerEvent({
            event,
            ids: entry.ids.ids,
            potentialType: event.type,
            receiverCatalogType,
          });
        } else {
          await entry.receiver.syncLibraryEvent({
            event,
            ids: entry.ids.ids,
            potentialType: event.type,
            receiverCatalogType,
          });
        }
      },
    ),
  );

  const results = await Promise.allSettled(tasks);
  const failures = results.filter(
    (result) => result.status === 'rejected',
  ).length;
  return { status: 200, failures };
}
