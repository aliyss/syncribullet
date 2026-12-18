import { yearsToString } from '~/utils/helpers/date';
import type { RequireAtLeastOne, Year } from '~/utils/helpers/generics';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDSources } from '~/utils/receiver/types/id';
import type { IDs } from '~/utils/receiver/types/id';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';

import type { CinemetaServerReceiver } from '../../cinemeta/receiver-server';
import { CinemetaCatalogType } from '../../cinemeta/types/catalog/catalog-type';
import type { KitsuAddonServerReceiver } from '../../kitsu-addon/receiver-server';
import { KitsuAddonCatalogType } from '../../kitsu-addon/types/catalog/catalog-type';
import type { SimklLibraryListEntry } from '../types/simkl/library';
import { buildLibraryObjectUserDescription } from './description';

export async function buildSimklMetaObject(
  object: SimklLibraryListEntry,
  potentialType: ManifestReceiverTypes,
  kitsuAddonServerReceiver: KitsuAddonServerReceiver,
  cinemetaServerReceiver: CinemetaServerReceiver,
): Promise<MetaObject> {
  let newIds: RequireAtLeastOne<IDs> | undefined;
  let cinemetaCatalogType;
  let kitsuAddonCatalogType;

  let meta: MetaObject | undefined;

  if ('movie' in object) {
    newIds = object.movie.ids;
    const manifestCatalogType = ManifestReceiverTypes.MOVIE;
    cinemetaCatalogType = CinemetaCatalogType.MOVIE;
    kitsuAddonCatalogType = KitsuAddonCatalogType.ANIME;

    const id = createIDCatalogString(object.movie.ids);
    if (!id) {
      throw new Error('No ID found!');
    }

    const partialMeta = {
      id,
      name: object.movie.title,
      type: manifestCatalogType,
      releaseInfo: yearsToString(object.movie.year, undefined),
      poster: 'https://simkl.in/posters/' + object.movie.poster + '_0.jpg',
      description: buildLibraryObjectUserDescription(object),
    } satisfies MetaObject;
    meta = partialMeta;
  } else if ('show' in object) {
    newIds = object.show.ids;
    const manifestCatalogType = ManifestReceiverTypes.SERIES;
    cinemetaCatalogType = CinemetaCatalogType.SERIES;
    kitsuAddonCatalogType = KitsuAddonCatalogType.ANIME;

    if ('anime_type' in object) {
      if (['movie', 'music video', 'special'].includes(object.anime_type)) {
        cinemetaCatalogType = CinemetaCatalogType.MOVIE;
      }
    }

    const id = createIDCatalogString(object.show.ids);
    if (!id) {
      throw new Error('No ID found!');
    }

    const partialMeta = {
      id,
      name: object.show.title,
      type: manifestCatalogType,
      releaseInfo: object.show.year?.toString() as Year,
      poster: 'https://simkl.in/posters/' + object.show.poster + '_0.jpg',
      background: object.show.fanart ?? undefined,
      description: buildLibraryObjectUserDescription(object),
    } satisfies MetaObject;
    meta = partialMeta;
  }

  if (newIds) {
    let response;

    if (newIds.kitsu && kitsuAddonCatalogType) {
      try {
        const usableIds = newIds as RequireAtLeastOne<IDs> &
          Pick<IDs, IDSources.KITSU>;
        response = await kitsuAddonServerReceiver.getMetaObject(
          usableIds,
          kitsuAddonCatalogType,
          potentialType,
        );
      } catch (e) {
        if (e instanceof Error && e.message.includes('Not found')) {
          // Do nothing
        } else if (e instanceof Error && e.message.includes('meta object')) {
          console.error(e.message);
        } else {
          console.error(e);
        }
      }
    }

    if (!response && newIds.imdb && cinemetaCatalogType) {
      // Required to satisfy TypeScript
      const usableIds = newIds as RequireAtLeastOne<IDs> &
        Pick<IDs, IDSources.IMDB>;
      try {
        response = await cinemetaServerReceiver.getMetaObject(
          usableIds,
          cinemetaCatalogType,
          potentialType,
        );
      } catch (e) {
        if (e instanceof Error && e.message.includes('Not found')) {
          // Do nothing
        } else if (e instanceof Error && e.message.includes('meta object')) {
          console.error(e.message);
        } else {
          // console.error(e);
        }
      }
    }

    if (response) {
      meta = {
        ...(meta as any),
        ...response,
        trailers: [...(response.trailers ?? []), ...(meta?.trailers ?? [])],
        description: meta?.description + '\n' + (response.description ?? ''),
      };
    }
  }

  if (!meta) {
    throw new Error('No meta found!');
  }

  return meta;
}
