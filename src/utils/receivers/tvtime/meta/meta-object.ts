import { yearsToString } from '~/utils/helpers/date';
import type { RequireAtLeastOne } from '~/utils/helpers/generics';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';

import type {
  TVTimeLibraryEntryMovie,
  TVTimeLibraryEntryShow,
} from '../types/tvtime/library-entry';

export function buildTVTimeMetaObjectMovie(
  object: TVTimeLibraryEntryMovie,
): MetaObject {
  const newIds = {
    imdb: object.meta.imdb_id,
    tvdb: object.meta.external_sources.find((x) => x.source === 'tvdb')?.id,
    tvtime: object.uuid,
  } as RequireAtLeastOne<IDs>;

  const manifestCatalogType = ManifestReceiverTypes.MOVIE;

  const id = createIDCatalogString(newIds, false);

  if (!id) {
    throw new Error('No ID found!');
  }

  const meta: MetaObject | undefined = {
    id: id,
    name: object.meta.name,
    type: manifestCatalogType,
    logo: newIds.imdb
      ? `https://images.metahub.space/logo/medium/${newIds.imdb}/img`
      : undefined,
    releaseInfo: yearsToString(
      object.meta.first_release_date.split('-')[0] as any,
      undefined,
    ) as any,
    background: object.meta.fanart[0]?.url,
    poster: object.meta.posters[0]?.url,
    genres: object.meta.genres,
    description: object.meta.overview,
  } satisfies MetaObject;

  return meta;
}

export function buildTVTimeMetaObjectShow(
  object: TVTimeLibraryEntryShow,
): MetaObject {
  const newIds = {
    imdb: object.imdb_id,
    tvdb: object.id,
  } as RequireAtLeastOne<IDs>;

  const manifestCatalogType = ManifestReceiverTypes.SERIES;

  const id = createIDCatalogString(newIds, false);

  if (!id) {
    throw new Error('No ID found!');
  }

  const meta: MetaObject | undefined = {
    id: id,
    name: object.name,
    imdbRating: object.rating.toString().slice(0, 3),
    runtime: `${object.runtime} min`,
    type: manifestCatalogType,
    logo: newIds.imdb
      ? `https://images.metahub.space/logo/medium/${newIds.imdb}/img`
      : undefined,
    releaseInfo: yearsToString(undefined, undefined) as any,
    background: object.fanart.url,
    poster: object.poster.url,
    genres: object.genres,
    description: object.overview,
  } satisfies MetaObject;

  return meta;
}
