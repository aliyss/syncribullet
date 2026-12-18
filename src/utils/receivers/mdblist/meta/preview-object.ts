import type { Year } from '~/utils/helpers/generics';
import type { MetaObject } from '~/utils/receiver/types/stremio/meta-object';
import type { MetaPreviewObject } from '~/utils/receiver/types/stremio/meta-preview-object';

export function buildMDBListMetaPreview(meta: MetaObject): MetaPreviewObject {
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
