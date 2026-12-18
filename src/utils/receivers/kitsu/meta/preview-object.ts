import { yearsToString } from '~/utils/helpers/date';
import type { RequireAtLeastOne, Year } from '~/utils/helpers/generics';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';
import type { MetaPreviewObject } from '~/utils/receiver/types/stremio/meta-preview-object';

import type { KitsuLibraryEntry } from '../types/kitsu/library-entry';
import { buildLibraryObjectUserDescription } from './description';

export async function buildKitsuMetaPreview(
  object: KitsuLibraryEntry,
  newIds: RequireAtLeastOne<IDs>,
): Promise<MetaPreviewObject> {
  const manifestCatalogType =
    object.meta.attributes.showType.toUpperCase() === 'MOVIE' ||
    (object.meta.attributes.nsfw &&
      object.meta.attributes.showType.toUpperCase() === 'OVA')
      ? ManifestReceiverTypes.MOVIE
      : ManifestReceiverTypes.SERIES;

  const id = createIDCatalogString(newIds, true);

  if (!id) {
    throw new Error('No ID found!');
  }

  const meta: MetaObject | undefined = {
    id,
    name:
      object.meta.attributes.titles.en ??
      object.meta.attributes.titles.en_us ??
      object.meta.attributes.titles.en_jp ??
      object.meta.attributes.titles.ja_jp ??
      'Unknown Title',
    type: manifestCatalogType,
    logo: newIds.imdb
      ? `https://images.metahub.space/logo/medium/${newIds.imdb}/img`
      : undefined,
    releaseInfo: yearsToString(
      object.meta.attributes.startDate?.split('-')[0] as any,
      object.meta.attributes.endDate?.split('-')[0] as any,
    ) as any,
    poster:
      object.meta.attributes.posterImage.medium ??
      object.meta.attributes.posterImage.large ??
      object.meta.attributes.posterImage.original,
    background:
      object.meta.attributes.coverImage?.original ??
      object.meta.attributes.coverImage?.large ??
      object.meta.attributes.posterImage.original,
    genres: object.genres || [],
    imdbRating: (
      Math.round(parseFloat(object.meta.attributes.averageRating || '0')) / 10
    ).toString(),
    description: buildLibraryObjectUserDescription(object),
  } satisfies MetaObject;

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
