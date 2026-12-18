import type { PickByArrays, RequireAtLeastOne } from '~/utils/helpers/generics';
import { getMappingIdsHaglund } from '~/utils/mappings/haglund';
import { ReceiverServer } from '~/utils/receiver/receiver-server';
import { IDSources } from '~/utils/receiver/types/id';
import type { IDs } from '~/utils/receiver/types/id';
import type { ManifestCatalogExtraParametersOptions } from '~/utils/receiver/types/manifest-types';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';
import type { MetaPreviewObject } from '~/utils/receiver/types/stremio/meta-preview-object';

import { KitsuAddonServerReceiver } from '../kitsu-addon/receiver-server';
import { getKitsuCurrentUser } from './api/current-user';
import {
  getKitsuMetaObject,
  getKitsuMinimalMetaObject,
} from './api/meta-object';
import { getKitsuMetaPreviews } from './api/meta-previews';
import { syncKitsuMetaObject } from './api/sync';
import {
  defaultCatalogs,
  defaultImportCatalogs,
  defaultLiveSyncTypes,
  internalIds,
  liveSyncTypes,
  manifestCatalogItems,
  receiverInfo,
  receiverTypeMapping,
  receiverTypeReverseMapping,
  syncIds,
} from './constants';
import { buildKitsuMetaObject } from './meta/meta-object';
import { buildKitsuMetaPreview } from './meta/preview-object';
import type { KitsuCatalogStatus } from './types/catalog/catalog-status';
import type { KitsuCatalogType } from './types/catalog/catalog-type';
import type { KitsuAnimeEntry } from './types/kitsu/anime-entry';
import type {
  KitsuLibraryEntry,
  KitsuLibraryEntryIncluded,
} from './types/kitsu/library-entry';
import type { KitsuMCIT } from './types/manifest';

export class KitsuServerReceiver extends ReceiverServer<KitsuMCIT> {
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

  kitsuAddonServerReceiver: KitsuAddonServerReceiver;
  protected usesPlayerProgress = true;

  constructor() {
    super();
    this.kitsuAddonServerReceiver = new KitsuAddonServerReceiver();
  }

  async getMappingIds(
    id: string,
    source: IDSources,
  ): Promise<RequireAtLeastOne<IDs> | {}> {
    let mappingIds = {};
    try {
      mappingIds = {
        ...mappingIds,
        ...(await getMappingIdsHaglund(id, source)),
      };
    } catch (e) {
      console.error(e);
    }
    return mappingIds;
  }

  async _convertPreviewObjectToMetaPreviewObject(
    object: KitsuLibraryEntry,
  ): Promise<MetaPreviewObject> {
    const newIds = {
      'kitsu-nsfw': object.meta.attributes.nsfw ? object.meta.id : undefined,
      kitsu: object.meta.id,
      ...(await this.getMappingIds(object.meta.id.toString(), IDSources.KITSU)),
    } as RequireAtLeastOne<IDs>;

    return buildKitsuMetaPreview(object, newIds);
  }

  async _convertObjectToMetaObject(
    object: KitsuAnimeEntry,
  ): Promise<MetaObject> {
    const newIds = {
      'kitsu-nsfw': object.attributes.nsfw ? object.id : undefined,
      kitsu: object.id,
      ...(await this.getMappingIds(object.id.toString(), IDSources.KITSU)),
    } as RequireAtLeastOne<IDs>;

    return buildKitsuMetaObject(object, newIds);
  }

  async _getMetaPreviews(
    type: KitsuCatalogType,
    _potentialTypes: KitsuCatalogType[],
    status: KitsuCatalogStatus,
    options?: ManifestCatalogExtraParametersOptions,
  ): Promise<KitsuLibraryEntry[]> {
    const currentUser = await getKitsuCurrentUser(this.userSettings);
    const previews = await getKitsuMetaPreviews(
      type,
      status,
      this.userSettings,
      currentUser,
      options?.skip || 0,
      100,
      options?.genre,
    );

    return previews;
  }

  async _getMetaObject(
    ids: PickByArrays<IDs, KitsuMCIT['internalIds']>,
    type: KitsuMCIT['receiverCatalogType'],
    // potentialTypes: AnilistMCIT['receiverCatalogType'][],
  ): Promise<KitsuAnimeEntry | undefined> {
    if ('kitsu-nsfw' in ids && ids['kitsu-nsfw']) {
      return await getKitsuMetaObject(
        ids['kitsu-nsfw'],
        type,
        this.userSettings,
      );
    }
  }

  async _syncMetaObject(
    ids: {
      ids: PickByArrays<IDs, KitsuMCIT['syncIds']>;
      count:
        | {
            season: number;
            episode: number;
          }
        | undefined;
    },
    type: KitsuMCIT['receiverCatalogType'],
    // potentialTypes: AnilistMCIT['receiverCatalogType'][],
  ): Promise<void> {
    if (!ids.ids.kitsu) {
      throw new Error('No Kitsu ID provided!');
    }
    const currentUser = await getKitsuCurrentUser(this.userSettings);
    const currentProgressMedia = await getKitsuMinimalMetaObject(
      ids.ids.kitsu,
      type,
      this.userSettings,
      currentUser,
    );
    let status =
      'type' in currentProgressMedia.data[0] &&
      currentProgressMedia.data[0].type === 'anime'
        ? 'current'
        : currentProgressMedia.data[0]?.attributes?.status;

    if (status === 'completed') {
      return;
    }
    if (status === 'on_hold' || status === 'dropped' || status === 'planned') {
      status = 'current';
    }
    const anime = (
      currentProgressMedia.included[0] as KitsuLibraryEntryIncluded | undefined
    )?.attributes;
    const animeEpisodeCount = anime?.episodeCount || 1;

    if (status === 'current' && !ids.count) {
      status = 'completed';
      ids.count = {
        season: 0,
        episode: animeEpisodeCount,
      };
    } else if (
      status === 'current' &&
      ids.count &&
      ids.count.episode >= animeEpisodeCount &&
      anime?.status === 'finished'
    ) {
      status = 'completed';
      ids.count = {
        season: 0,
        episode: animeEpisodeCount,
      };
    }

    await syncKitsuMetaObject(
      ids.ids.kitsu,
      status,
      ids.count,
      this.userSettings,
      currentUser,
      'type' in currentProgressMedia.data[0] &&
        currentProgressMedia.data[0].type === 'anime'
        ? undefined
        : currentProgressMedia.data[0].id,
    );
  }
}
