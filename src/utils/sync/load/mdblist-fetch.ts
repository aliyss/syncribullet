import { axiosInstance } from '~/utils/axios/cache';

const BASE_URL = 'https://api.mdblist.com';
const PAGE_LIMIT = 500;
const MAX_PAGES = 20;

export type RawIds = {
  imdb?: string;
  tmdb?: number;
  tvdb?: number;
  trakt?: number;
  mdblist?: string;
  kitsu?: number;
};

export type RawMedia = {
  title?: string;
  ids?: RawIds;
  poster?: string;
  total_aired_episodes?: number;
  total_episodes?: number;
};

export type RawWatchlist = {
  title?: string;
  mediatype?: string;
  imdb_id?: string;
  tmdb_id?: number;
  tvdb_id?: number;
  mdblist_id?: string;
  poster?: string;
  watchlist_at?: string;
  created_at?: string;
};

export type RawHistory = {
  last_watched_at?: string;
  movie?: RawMedia;
  show?: RawMedia;
};

export type RawUpNext = {
  show: RawMedia;
  progress?: {
    watched_episode_count?: number;
    total_episode_count?: number;
  };
  last_watched_at?: string;
};

export type RawDropped = {
  dropped_at?: string;
  show?: RawMedia;
};

async function getPage<T>(
  path: string,
  apikey: string,
  offset: number,
  extra: Record<string, string | number> = {},
): Promise<T> {
  const response = await axiosInstance(`${BASE_URL}${path}`, {
    method: 'GET',
    params: { apikey, limit: PAGE_LIMIT, offset, ...extra },
  });
  return response.data as T;
}

export async function loadWatchlist(apikey: string): Promise<RawWatchlist[]> {
  const items: RawWatchlist[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await getPage<{
      movies?: RawWatchlist[];
      shows?: RawWatchlist[];
      pagination?: { has_more?: boolean };
    }>('/watchlist/items', apikey, page * PAGE_LIMIT, {
      append_to_response: 'poster',
    });
    const movies = data.movies ?? [];
    const shows = data.shows ?? [];
    items.push(...movies, ...shows);
    const hasMore = data.pagination
      ? Boolean(data.pagination.has_more)
      : movies.length + shows.length >= PAGE_LIMIT;
    if (!hasMore) break;
  }
  return items;
}

export async function loadHistory(apikey: string): Promise<{
  movies: RawHistory[];
  shows: RawHistory[];
  episodes: RawHistory[];
}> {
  const movies: RawHistory[] = [];
  const shows: RawHistory[] = [];
  const episodes: RawHistory[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await getPage<{
      movies?: RawHistory[];
      shows?: RawHistory[];
      episodes?: RawHistory[];
      pagination?: { has_more?: boolean };
    }>('/sync/watched', apikey, page * PAGE_LIMIT, {
      append_to_response: 'poster',
    });
    const pageMovies = data.movies ?? [];
    const pageShows = data.shows ?? [];
    const pageEpisodes = data.episodes ?? [];
    movies.push(...pageMovies);
    shows.push(...pageShows);
    episodes.push(...pageEpisodes);
    const hasMore = data.pagination
      ? Boolean(data.pagination.has_more)
      : Math.max(pageMovies.length, pageShows.length, pageEpisodes.length) >=
        PAGE_LIMIT;
    if (!hasMore) break;
  }
  return { movies, shows, episodes };
}

export async function loadUpnext(apikey: string): Promise<RawUpNext[]> {
  const items: RawUpNext[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await getPage<{
      items?: RawUpNext[];
      has_more?: boolean;
    }>('/upnext', apikey, page * PAGE_LIMIT);
    const pageItems = data.items ?? [];
    items.push(...pageItems);
    if (!data.has_more || !pageItems.length) break;
  }
  return items;
}

export async function loadDropped(apikey: string): Promise<RawDropped[]> {
  const shows: RawDropped[] = [];
  for (let page = 0; page < MAX_PAGES; page++) {
    const data = await getPage<{
      shows?: RawDropped[];
      pagination?: { has_more?: boolean };
    }>('/sync/dropped', apikey, page * PAGE_LIMIT, {
      append_to_response: 'poster',
    });
    const pageShows = data.shows ?? [];
    shows.push(...pageShows);
    const hasMore = data.pagination
      ? Boolean(data.pagination.has_more)
      : pageShows.length >= PAGE_LIMIT;
    if (!hasMore) break;
  }
  return shows;
}

export async function enrichIds(
  ids: RawIds | undefined,
  apikey: string,
): Promise<RawIds | undefined> {
  if (!ids?.mdblist || ids.imdb) return ids;
  try {
    const response = await axiosInstance(
      `${BASE_URL}/mdblist/show/${ids.mdblist}`,
      { method: 'GET', params: { apikey } },
    );
    const extra = response.data?.ids as RawIds | undefined;
    return extra ? { ...extra, ...ids } : ids;
  } catch {
    return ids;
  }
}
