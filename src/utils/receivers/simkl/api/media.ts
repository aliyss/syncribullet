import { ManifestReceiverTypes } from '~/utils/manifest';
import { testMaybeAnime } from '~/utils/receiver/types/id';
import type { IDs } from '~/utils/receiver/types/id';

import type { MediaCount } from '../../../events/event';

export type SimklWriteIds = {
  simkl?: number;
  imdb?: string;
  tmdb?: number;
  tvdb?: number;
  mal?: number;
  anilist?: number;
  kitsu?: number;
};

export type SimklSeason = {
  number: number;
  episodes: {
    number: number;
  }[];
};

export function buildSimklIds(ids: Partial<IDs>): SimklWriteIds {
  const result: SimklWriteIds = {};
  if (ids.simkl !== undefined) result.simkl = ids.simkl;
  if (ids.imdb !== undefined) result.imdb = ids.imdb;
  if (ids.tmdb !== undefined) result.tmdb = ids.tmdb;
  if (ids.tvdb !== undefined) result.tvdb = ids.tvdb;
  if (ids.mal !== undefined) result.mal = ids.mal;
  if (ids.anilist !== undefined) result.anilist = ids.anilist;
  if (ids.kitsu !== undefined) result.kitsu = ids.kitsu;
  if (!Object.keys(result).length) {
    throw new Error('No Simkl-compatible IDs found.');
  }
  return result;
}

export function isSimklMovie(type: ManifestReceiverTypes): boolean {
  return type === ManifestReceiverTypes.MOVIE;
}

export function isSimklAnime(
  type: ManifestReceiverTypes,
  ids: Partial<IDs>,
): boolean {
  return type === ManifestReceiverTypes.ANIME || testMaybeAnime(ids);
}

export function buildSimklSeasons(episodes: MediaCount[]): SimklSeason[] {
  const seasons = new Map<number, Set<number>>();
  for (const episode of episodes) {
    const current = seasons.get(episode.season) ?? new Set<number>();
    current.add(episode.episode);
    seasons.set(episode.season, current);
  }
  return [...seasons.entries()].map(([number, episodesInSeason]) => ({
    number,
    episodes: [...episodesInSeason]
      .sort((a, b) => a - b)
      .map((episode) => ({ number: episode })),
  }));
}

export function buildSimklItemKey(
  ids: Partial<IDs>,
  count: MediaCount | undefined,
): string {
  const idKeys: string[] = [];
  for (const key of Object.keys(ids) as (keyof IDs)[]) {
    const value = ids[key];
    if (value !== undefined) {
      idKeys.push(`${key}:${String(value)}`);
    }
  }
  const joined = idKeys.sort().join('|');
  return count ? `${joined}|s:${count.season}|e:${count.episode}` : joined;
}
