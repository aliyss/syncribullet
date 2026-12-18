import type {
  DeepWriteable,
  PickByArrays,
  RequireAtLeastOne,
  Year,
} from '~/utils/helpers/generics';
import type { ManifestReceiverTypes } from '~/utils/manifest';
import { ReceiverServer } from '~/utils/receiver/receiver-server';
import type { ReceiverSyncEventInput } from '~/utils/receiver/sync-event';
import type { IDs } from '~/utils/receiver/types/id';
import type { ManifestCatalogExtraParametersOptions } from '~/utils/receiver/types/manifest-types';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';
import type { MetaPreviewObject } from '~/utils/receiver/types/stremio/meta-preview-object';

import type { LibraryEvent, PlayerEvent } from '../../events/event';
import { CinemetaServerReceiver } from '../cinemeta/receiver-server';
import { KitsuAddonServerReceiver } from '../kitsu-addon/receiver-server';
import { getSimklMetaPreviews } from './api/meta-previews';
import { checkinSimklMetaObject, scrobbleSimkl } from './api/scrobble';
import { syncSimklLibraryEvent } from './api/sync';
import { defaultCatalogs, manifestCatalogItems } from './catalog-items';
import {
  defaultImportCatalogs,
  defaultLiveSyncTypes,
  internalIds,
  liveSyncTypes,
  receiverInfo,
  receiverTypeMapping,
  receiverTypeReverseMapping,
  syncIds,
} from './constants';
import { buildSimklMetaObject } from './meta/meta-object';
import type { SimklCatalogStatus } from './types/catalog/catalog-status';
import { SimklCatalogType } from './types/catalog/catalog-type';
import type { SimklMCIT } from './types/manifest';
import type { SimklLibraryListEntry } from './types/simkl/library';

export class SimklServerReceiver extends ReceiverServer<SimklMCIT> {
  internalIds = internalIds;
  syncIds = syncIds;

  receiverTypeMapping = receiverTypeMapping;
  receiverTypeReverseMapping = receiverTypeReverseMapping;

  receiverInfo = receiverInfo;
  manifestCatalogItems = manifestCatalogItems;
  defaultCatalogs = defaultCatalogs;
  defaultImportCatalogs = defaultImportCatalogs;
  liveSyncTypes = liveSyncTypes;
  defaultLiveSyncTypes = defaultLiveSyncTypes;

  cinemetaServerReceiver: CinemetaServerReceiver;
  kitsuAddonServerReceiver: KitsuAddonServerReceiver;
  HAS_INTERNAL_SKIP = false;

  constructor() {
    super();
    this.cinemetaServerReceiver = new CinemetaServerReceiver();
    this.kitsuAddonServerReceiver = new KitsuAddonServerReceiver();
  }

  async getMappingIds(
    id: string,
    source: string,
  ): Promise<RequireAtLeastOne<IDs> | {}> {
    console.log(id, source);
    throw new Error('Method not implemented.');
  }

  async _convertPreviewObjectToMetaPreviewObject(
    previewObject: SimklLibraryListEntry,
    oldType: SimklMCIT['receiverCatalogType'],
  ): Promise<MetaPreviewObject> {
    const meta = await this._convertObjectToMetaObject(
      previewObject,
      undefined,
      oldType,
      this.receiverTypeMapping[oldType],
    );

    return {
      id: meta.id,
      type: meta.type,
      releaseInfo: meta.releaseInfo as Year,
      name: meta.name,
      logo: meta.logo,
      background: meta.background,
      poster: meta.poster,
      posterShape: meta.posterShape,
      imdbRating: meta.imdbRating,
      links: meta.links,
      genres: meta.genres,
      description: meta.description,
      trailers: meta.trailers,
    };
  }

  async _convertObjectToMetaObject(
    object: SimklLibraryListEntry,
    _oldIds:
      | PickByArrays<IDs, DeepWriteable<SimklServerReceiver['internalIds']>>
      | undefined,
    _oldType: SimklCatalogType,
    potentialType: ManifestReceiverTypes,
  ): Promise<MetaObject> {
    return buildSimklMetaObject(
      object,
      potentialType,
      this.kitsuAddonServerReceiver,
      this.cinemetaServerReceiver,
    );
  }

  async _getMetaPreviews(
    type: SimklCatalogType,
    _potentialTypes: SimklCatalogType[],
    status: SimklCatalogStatus,
    options?: ManifestCatalogExtraParametersOptions,
  ): Promise<SimklLibraryListEntry[]> {
    const previews = await getSimklMetaPreviews(
      type,
      status,
      this.userSettings,
    );
    return [
      ...(previews.movies ?? []),
      ...(previews.shows ?? []),
      ...(previews.anime?.filter((o) => {
        if (
          type === SimklCatalogType.ANIME &&
          options?.genre &&
          o.anime_type !== options.genre
        ) {
          return false;
        }
        return true;
      }) ?? []),
    ].sort((a, b) => {
      const dateA = a.last_watched_at || a.added_to_watchlist_at;
      const dateB = b.last_watched_at || b.added_to_watchlist_at;
      return dateB.localeCompare(dateA);
    });
  }

  _getMetaObject(
    ids: PickByArrays<IDs, SimklMCIT['syncIds']>,
    type: SimklMCIT['receiverCatalogType'],
  ): Promise<SimklLibraryListEntry> {
    console.log('SimklServerReceiver -> _getMetaObject -> id', ids, type);
    throw new Error('Method not implemented.');
  }

  async _syncMetaObject(
    ids: {
      ids: PickByArrays<IDs, SimklMCIT['syncIds']>;
      count:
        | {
            season: number;
            episode: number;
          }
        | undefined;
    },
    _type: SimklMCIT['receiverCatalogType'] | undefined,
    potentialType: ManifestReceiverTypes,
  ): Promise<void> {
    await checkinSimklMetaObject(
      {
        ids: ids.ids,
        count: ids.count,
        type: potentialType,
      },
      this.userSettings,
    );
  }

  protected async _syncPlayerEvent(
    input: ReceiverSyncEventInput<SimklMCIT, PlayerEvent>,
  ): Promise<void> {
    await scrobbleSimkl(
      {
        event: input.event,
        ids: input.ids,
        count: input.event.count,
      },
      this.userSettings,
    );
  }

  protected async _syncLibraryEvent(
    input: ReceiverSyncEventInput<SimklMCIT, LibraryEvent>,
  ): Promise<void> {
    await syncSimklLibraryEvent(input.event, input.ids, this.userSettings);
  }
}
