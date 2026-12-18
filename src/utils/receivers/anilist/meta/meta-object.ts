import { yearsToString } from '~/utils/helpers/date';
import type { RequireAtLeastOne } from '~/utils/helpers/generics';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { createIDCatalogString } from '~/utils/receiver/types/catalog-id';
import type { IDs } from '~/utils/receiver/types/id';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';

import type { AnilistLibraryListEntry } from '../types/anilist/library';
import { buildLibraryObjectUserDescription } from './description';

export function buildAnilistMetaObject(
  object: AnilistLibraryListEntry,
  mappingIds: RequireAtLeastOne<IDs> | {},
): MetaObject {
  const newIds = {
    anilist: object.media.id,
    mal: object.media.idMal,
    ...mappingIds,
  } as RequireAtLeastOne<IDs>;

  if (newIds.kitsu && object.media.isAdult) {
    newIds['kitsu-nsfw'] = newIds.kitsu;
  }

  const manifestCatalogType =
    object.media.format?.toUpperCase() === 'MOVIE' ||
    (object.media.isAdult && object.media.format?.toUpperCase() === 'OVA')
      ? ManifestReceiverTypes.MOVIE
      : ManifestReceiverTypes.SERIES;

  const id = createIDCatalogString(newIds);

  if (!id) {
    throw new Error('No ID found!');
  }

  const meta: MetaObject | undefined = {
    id,
    name:
      object.media.title.userPreferred ??
      object.media.title.english ??
      object.media.title.native,
    type: manifestCatalogType,
    logo: newIds.imdb
      ? `https://images.metahub.space/logo/medium/${newIds.imdb}/img`
      : undefined,
    releaseInfo: yearsToString(
      object.media.startDate?.year,
      object.media.endDate?.year,
    ) as any,
    poster: object.media.coverImage.large,
    background: object.media.bannerImage || undefined,
    genres: [...object.media.genres, ...object.media.tags.map((o) => o.name)],
    imdbRating: (object.media.averageScore / 10).toString(),
    posterShape: 'poster',
    description: buildLibraryObjectUserDescription(object),
    trailers:
      object.media.trailer?.id && object.media.trailer.site === 'youtube'
        ? [
            {
              source: object.media.trailer.id,
              type: 'Trailer',
            },
          ]
        : [],
  } satisfies MetaObject;

  return meta;
}
