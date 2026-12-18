import { buildReceiversFromUserConfigBuildMinifiedStrings } from '../config/build-server-receivers';
import type { UserConfigMap } from '../config/user-config';
import type { MediaCount } from '../events/event';
import { exists } from '../helpers/array';
import type { PickByArrays } from '../helpers/generics';
import type { ManifestReceiverTypes } from '../manifest';
import { getMappingIdsHaglundIMDB } from '../mappings/haglund';
import { getMappingIdsTVTimeIMDB } from '../mappings/tvtime';
import { KitsuAddonServerReceiver } from '../receivers/kitsu-addon/receiver-server';
import type { IDs } from './types/id';
import type { ReceiverServers } from './types/receivers';

export type ResolvedSyncReceiver = {
  receiver: ReceiverServers;
  ids: {
    ids: PickByArrays<IDs, ReceiverServers['syncIds']>;
    count: MediaCount | undefined;
  };
};

export async function resolveSyncReceivers(input: {
  userConfig: UserConfigMap;
  ids: {
    ids: Partial<IDs>;
    count: MediaCount | undefined;
  };
  potentialType: ManifestReceiverTypes;
}): Promise<ResolvedSyncReceiver[]> {
  const receivers = await buildReceiversFromUserConfigBuildMinifiedStrings(
    input.userConfig,
  );
  const ids: { ids: Partial<IDs>; count: MediaCount | undefined } = {
    ids: { ...input.ids.ids },
    count: input.ids.count,
  };

  if (ids.ids.kitsu) {
    const kitsuAddonServerReceiver = new KitsuAddonServerReceiver();
    ids.ids = {
      ...ids.ids,
      ...(await kitsuAddonServerReceiver.getMappingIds(
        ids.ids.kitsu.toString(),
      )),
    };
  } else if (ids.ids.imdb) {
    ids.ids = {
      ...ids.ids,
      ...(await getMappingIdsHaglundIMDB(
        ids.ids.imdb.toString(),
        ids.count?.season,
      )),
      ...(receivers.tvtime
        ? await getMappingIdsTVTimeIMDB(
            ids.ids.imdb.toString(),
            receivers.tvtime.receiverTypeReverseMapping[input.potentialType],
            receivers.tvtime.userSettings,
          )
        : {}),
    };
  }

  const idTypes = Object.keys(ids.ids) as (keyof IDs)[];
  return Object.values(receivers)
    .map((receiver) => {
      if (!receiver) {
        return;
      }
      const metaIds = [...receiver.syncIds].find((x) =>
        idTypes.find((id) => x.includes(id as never)),
      );
      if (!metaIds) {
        return;
      }
      return {
        receiver: receiver as unknown as ReceiverServers,
        ids: ids as ResolvedSyncReceiver['ids'],
      };
    })
    .filter(exists);
}
