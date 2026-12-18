import { MDBListCatalogStatus } from '../types/catalog/catalog-status';
import type {
  MDBListDroppedItem,
  MDBListLibrary,
  MDBListUpNextItem,
  MDBListWatchedItem,
  MDBListWatchlistItem,
} from '../types/mdblist-library';

type CatalogRequest = {
  url: string;
  transform: (data: any) => MDBListLibrary;
};

export function buildMDBListCatalogRequest(
  status: MDBListCatalogStatus,
  apikey: string,
): CatalogRequest {
  switch (status) {
    case MDBListCatalogStatus.WATCHLIST:
      // Watchlist endpoint with metadata enrichment
      return {
        url: `https://api.mdblist.com/watchlist/items?apikey=${apikey}&limit=100&append_to_response=genres,poster,description,ratings`,
        transform: (data) => ({
          movies: (data.movies || []).map((item: MDBListWatchlistItem) => ({
            ...item,
            mediatype: 'movie' as const,
          })),
          shows: (data.shows || []).map((item: MDBListWatchlistItem) => ({
            ...item,
            mediatype: 'show' as const,
          })),
        }),
      };

    case MDBListCatalogStatus.HISTORY:
      // Watched history endpoint with metadata enrichment
      return {
        url: `https://api.mdblist.com/sync/watched?apikey=${apikey}&limit=100&append_to_response=genres,ratings`,
        transform: (data) => ({
          movies: (data.movies || []).map((item: MDBListWatchedItem) => ({
            id: 0,
            adult: 0,
            title: item.movie?.title || '',
            imdb_id: item.movie?.ids.imdb || '',
            tvdb_id: item.movie?.ids.tvdb || null,
            language: 'en',
            mediatype: 'movie' as const,
            release_year: item.movie?.year || 0,
            watchlist_at: item.last_watched_at,
            spoken_language: 'en',
            country: 'us',
            rank: 0,
            // Preserve enriched metadata
            poster: (item.movie as any)?.poster,
            description: (item.movie as any)?.description,
            genres: (item.movie as any)?.genres,
            ratings: (item.movie as any)?.ratings,
          })),
          shows: (data.shows || []).map((item: MDBListWatchedItem) => ({
            id: 0,
            adult: 0,
            title: item.show?.title || '',
            imdb_id: item.show?.ids.imdb || '',
            tvdb_id: item.show?.ids.tvdb || null,
            language: 'en',
            mediatype: 'show' as const,
            release_year: item.show?.year || 0,
            watchlist_at: item.last_watched_at,
            spoken_language: 'en',
            country: 'us',
            rank: 0,
            // Preserve enriched metadata
            poster: (item.show as any)?.poster,
            description: (item.show as any)?.description,
            genres: (item.show as any)?.genres,
            ratings: (item.show as any)?.ratings,
          })),
        }),
      };

    case MDBListCatalogStatus.DROPPED:
      // Dropped shows endpoint with metadata enrichment
      return {
        url: `https://api.mdblist.com/sync/dropped?apikey=${apikey}&limit=100&append_to_response=genres,ratings`,
        transform: (data) => ({
          movies: [],
          shows: (data.shows || []).map((item: MDBListDroppedItem) => ({
            id: 0,
            adult: 0,
            title: item.show.title,
            imdb_id: item.show.ids.imdb || '',
            tvdb_id: item.show.ids.tvdb || null,
            language: 'en',
            mediatype: 'show' as const,
            release_year: item.show.year,
            watchlist_at: item.dropped_at,
            spoken_language: 'en',
            country: 'us',
            rank: 0,
            // Preserve enriched metadata
            poster: (item.show as any)?.poster,
            description: (item.show as any)?.description,
            genres: (item.show as any)?.genres,
            ratings: (item.show as any)?.ratings,
          })),
        }),
      };

    case MDBListCatalogStatus.UPNEXT:
      // Up Next endpoint - in-progress shows with next unwatched episodes
      // Note: This endpoint only returns TMDB and MDBList IDs
      // IMDB IDs are enriched via MDBList media info API after initial fetch
      return {
        url: `https://api.mdblist.com/upnext?apikey=${apikey}&limit=100`,
        transform: (data) => ({
          movies: [],
          shows: (data.items || []).map((item: MDBListUpNextItem) => ({
            id: 0,
            adult: 0,
            title: item.show.title,
            imdb_id: item.show.ids.imdb || '',
            tvdb_id: item.show.ids.tvdb || null,
            tmdb_id: item.show.ids.tmdb,
            mdblist_id: item.show.ids.mdblist,
            language: 'en',
            mediatype: 'show' as const,
            release_year: item.show.year,
            watchlist_at: item.last_watched_at,
            spoken_language: 'en',
            country: 'us',
            rank: 0,
            // Poster from MDBList API
            poster: item.show.poster,
          })),
        }),
      };

    default:
      throw new Error(`Unsupported catalog status: ${status}`);
  }
}
