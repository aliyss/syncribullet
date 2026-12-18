import { yearsToString } from '~/utils/helpers/date';
import type { RequireAtLeastOne } from '~/utils/helpers/generics';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';

import type { KitsuAnimeEntry } from '../types/kitsu/anime-entry';

export async function buildKitsuMetaObject(
  object: KitsuAnimeEntry,
  newIds: RequireAtLeastOne<IDs>,
): Promise<MetaObject> {
  const manifestCatalogType =
    object.attributes.showType.toUpperCase() === 'MOVIE' ||
    (object.attributes.nsfw &&
      object.attributes.showType.toUpperCase() === 'OVA')
      ? ManifestReceiverTypes.MOVIE
      : ManifestReceiverTypes.SERIES;

  const id = createIDCatalogString(newIds, false);

  if (!id) {
    throw new Error('No ID found!');
  }

  const meta: MetaObject | undefined = {
    id: object.attributes.slug || id,
    name:
      object.attributes.titles.en_jp ??
      object.attributes.titles.en ??
      object.attributes.titles.en_us ??
      object.attributes.titles.ja_jp ??
      'Unknown Title',
    type: manifestCatalogType,
    logo: newIds.imdb
      ? `https://images.metahub.space/logo/medium/${newIds.imdb}/img`
      : undefined,
    releaseInfo: yearsToString(
      object.attributes.startDate?.split('-')[0] as any,
      object.attributes.endDate?.split('-')[0] as any,
    ) as any,
    background:
      object.attributes.coverImage?.original ??
      object.attributes.coverImage?.large ??
      object.attributes.posterImage.original,
    poster:
      object.attributes.posterImage.medium ??
      object.attributes.posterImage.large ??
      object.attributes.posterImage.original,
    genres: object.genres || [],
    videos: object.episodes?.map(
      (episode) =>
        ({
          id: object.attributes.nsfw
            ? (object.episodes?.length || 1) <= 1
              ? `${object.attributes.slug}`
              : `${object.attributes.slug}-${episode.attributes.number}`
            : `${id}:${episode.attributes.number}`,
          title:
            (episode.attributes.titles?.en_jp ??
              episode.attributes.titles?.en ??
              episode.attributes.titles?.en_us ??
              episode.attributes.titles?.ja_jp ??
              episode.attributes.canonicalTitle ??
              object.attributes.titles.en_jp ??
              object.attributes.titles.en ??
              object.attributes.titles.en_us ??
              object.attributes.titles.ja_jp ??
              'Unknown Title') +
            ' Ep.' +
            episode.attributes.number,
          season: episode.attributes.seasonNumber || 1,
          episode:
            episode.attributes.relativeNumber ?? episode.attributes.number ?? 1,
          released: episode.attributes.airdate
            ? new Date(episode.attributes.airdate).toISOString()
            : new Date(
                object.attributes.startDate || episode.attributes.createdAt,
              ).toISOString(),
          thumbnail:
            episode.attributes.thumbnail?.original ??
            object.attributes.posterImage.original,
          overview: episode.attributes.description,
        }) as any,
    ),
    imdbRating: (
      Math.round(parseFloat(object.attributes.averageRating || '0')) / 10
    ).toString(),
    description: object.attributes.description,
  } satisfies MetaObject;

  return meta;
}
