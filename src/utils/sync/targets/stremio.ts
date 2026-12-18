import { axiosCache } from '~/utils/axios/cache';
import { putStremioLibraryItems } from '~/utils/importers/stremio/api/library-put';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { getMappingIdsHaglund } from '~/utils/mappings/haglund';
import type { IDs } from '~/utils/receiver/types/id';
import { IDSources } from '~/utils/receiver/types/id';
import { WatchedBitField } from '~/utils/string/bitfield';

import type { SyncDiffEntry } from '../diff-library';
import { SyncSkipError, getSyncProgress } from '../library-item';
import type { StremioSyncConfig } from '../load/stremio';

type StremioState = {
  lastWatched: string | null;
  timeWatched: number;
  timeOffset: number;
  overallTimeWatched: number;
  timesWatched: number;
  flaggedWatched: number;
  duration: number;
  video_id: string | null;
  watched: string | null;
  noNotif: boolean;
};

type StremioVideo = {
  id: string;
  season?: number;
  episode?: number;
};

function emptyState(): StremioState {
  return {
    lastWatched: null,
    timeWatched: 0,
    timeOffset: 0,
    overallTimeWatched: 0,
    timesWatched: 0,
    flaggedWatched: 0,
    duration: 0,
    video_id: null,
    watched: null,
    noNotif: false,
  };
}

async function resolveStremioId(
  ids: Partial<IDs>,
): Promise<string | undefined> {
  if (ids.imdb) {
    return ids.imdb;
  }
  const candidates: { id: string; source: IDSources }[] = [];
  if (ids.anilist) {
    candidates.push({ id: String(ids.anilist), source: IDSources.ANILIST });
  }
  if (ids.mal) {
    candidates.push({ id: String(ids.mal), source: IDSources.MAL });
  }
  if (ids.kitsu) {
    candidates.push({ id: String(ids.kitsu), source: IDSources.KITSU });
  }
  for (const candidate of candidates) {
    try {
      const mapped = await getMappingIdsHaglund(candidate.id, candidate.source);
      if (mapped.imdb) {
        return mapped.imdb;
      }
    } catch {
      // Try the next ID source.
    }
  }
  return undefined;
}

async function getVideoIds(imdbId: string): Promise<string[]> {
  try {
    const response = await axiosCache(
      `https://v3-cinemeta.strem.io/meta/series/${imdbId}.json`,
      {
        id: `stremio-videos-${imdbId}`,
        method: 'GET',
        cache: {
          ttl: 1000 * 60 * 60 * 24,
          interpretHeader: false,
          staleIfError: 1000 * 60 * 60 * 5,
        },
      },
    );
    const videos = response.data?.meta?.videos as StremioVideo[] | undefined;
    if (!Array.isArray(videos) || !videos.length) {
      return [];
    }
    return [...videos]
      .sort(
        (a, b) =>
          (a.season ?? 0) - (b.season ?? 0) ||
          (a.episode ?? 0) - (b.episode ?? 0),
      )
      .map((video) => video.id);
  } catch {
    return [];
  }
}

function buildSeriesState(
  entry: SyncDiffEntry,
  videos: string[],
  now: string,
): StremioState {
  const state = emptyState();
  const { item } = entry;
  if (item.status === 'planned') {
    return state;
  }
  if (item.status === 'paused' || item.status === 'dropped') {
    throw new SyncSkipError(
      'Stremio does not support paused or dropped items.',
    );
  }
  const progress =
    item.status === 'completed' ? videos.length : getSyncProgress(item);
  if (!videos.length) {
    if (item.status === 'completed') {
      state.flaggedWatched = 1;
      state.timesWatched = Math.max(1, progress);
      state.lastWatched = item.updatedAt ?? now;
      return state;
    }
    if (progress <= 0) {
      throw new SyncSkipError('Stremio needs episode progress.');
    }
    state.timesWatched = progress;
    state.lastWatched = item.updatedAt ?? now;
    return state;
  }
  if (progress <= 0) {
    throw new SyncSkipError('Stremio needs episode progress.');
  }
  const count = Math.max(0, Math.min(progress, videos.length));
  state.watched = WatchedBitField.constructFromArray(
    videos.map((_, index) => index < count),
    videos,
  ).serialize();
  state.timesWatched = count;
  state.lastWatched = item.updatedAt ?? now;
  state.video_id = videos[count - 1] ?? null;
  if (item.status === 'completed') {
    state.flaggedWatched = 1;
  }
  return state;
}

export async function syncStremioItem(
  entry: SyncDiffEntry,
  config: StremioSyncConfig,
): Promise<void> {
  if (!config.auth?.authKey) {
    throw new Error('Connect Stremio first.');
  }
  const item = entry.item;
  const ids = entry.target ? { ...item.ids, ...entry.target.ids } : item.ids;
  const stremioId =
    entry.target?.entryId ?? item.entryId ?? (await resolveStremioId(ids));
  if (!stremioId) {
    throw new SyncSkipError('Stremio needs an IMDb ID.');
  }
  const isMovie = item.type === ManifestReceiverTypes.MOVIE;
  const now = new Date().toISOString();
  let state: StremioState;

  if (isMovie) {
    if (item.status !== 'planned' && item.status !== 'completed') {
      throw new SyncSkipError(
        'Stremio supports only planned or completed movies.',
      );
    }
    state = emptyState();
    if (item.status === 'completed') {
      state.flaggedWatched = 1;
      state.timesWatched = 1;
      state.lastWatched = item.updatedAt ?? now;
    }
  } else {
    const videos =
      item.status === 'planned' ||
      item.status === 'paused' ||
      item.status === 'dropped'
        ? []
        : await getVideoIds(stremioId);
    state = buildSeriesState(entry, videos, now);
  }

  await putStremioLibraryItems(config.auth, [
    {
      _id: stremioId,
      _syncIds: Object.fromEntries(
        Object.entries(ids).filter(([, value]) => value !== undefined),
      ),
      name: item.title,
      type: isMovie ? 'movie' : 'series',
      poster: item.poster ?? null,
      removed: false,
      temp: false,
      _ctime: entry.target?.updatedAt ?? now,
      _mtime: now,
      state,
    },
  ]);
}
