import type {
  TVTimeCatalogMovieStatus,
  TVTimeCatalogSeriesStatus,
  TVTimeCatalogStatus,
} from '../../types/catalog/catalog-status';
import { TVTimeCatalogType } from '../../types/catalog/catalog-type';
import type {
  TVTimeLibraryEntryMovie,
  TVTimeLibraryEntryShow,
} from '../../types/tvtime/library-entry';
import type { TVTimeUserSettings } from '../../types/user-settings';
import { getTVTimeMetaPreviewsMovie } from './movie';
import { getTVTimeMetaPreviewsSeries } from './series';

export const getTVTimeMetaPreviews = async (
  type: TVTimeCatalogType,
  status: TVTimeCatalogStatus,
  userConfig: TVTimeUserSettings,
  chunk: number,
  perChunk: number,
): Promise<(TVTimeLibraryEntryMovie | TVTimeLibraryEntryShow)[]> => {
  if (!userConfig.auth) {
    throw new Error('User not authenticated');
  }
  if (type === TVTimeCatalogType.SERIES) {
    return getTVTimeMetaPreviewsSeries(
      status as TVTimeCatalogSeriesStatus,
      userConfig.auth,
      chunk,
      perChunk,
    );
  }
  return getTVTimeMetaPreviewsMovie(
    status as TVTimeCatalogMovieStatus,
    userConfig.auth,
    chunk,
  );
};
