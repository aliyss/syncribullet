import { hashString } from '~/utils/helpers/hash';
import type { ManifestReceiverTypes } from '~/utils/manifest';
import type { IDs } from '~/utils/receiver/types/id';

import type { MediaCount, PlayerEvent } from '../../../events/event';
import type { SimklAuth } from '../types/auth';
import type { SimklUserSettings } from '../types/user-settings';
import {
  type SimklWriteIds,
  buildSimklIds,
  buildSimklItemKey,
  isSimklAnime,
  isSimklMovie,
} from './media';
import { postSimkl } from './request';

type ScrobbleBody = {
  progress?: number;
  movie?: { ids: SimklWriteIds };
  show?: { ids: SimklWriteIds };
  anime?: { ids: SimklWriteIds };
  episode?: { season: number; number: number };
};

const RECENT_PLAYER_WINDOW_MS = 5 * 60 * 1000;
const RECENT_MAX_KEYS = 500;

const recentPlayerActivity = new Map<string, number>();

function activityKey(auth: SimklAuth, itemKey: string): string {
  return hashString(`${auth.refresh_token ?? auth.access_token}|${itemKey}`);
}

function recordPlayerActivity(
  auth: SimklAuth,
  itemKey: string,
  now: number,
): void {
  if (
    !recentPlayerActivity.has(activityKey(auth, itemKey)) &&
    recentPlayerActivity.size >= RECENT_MAX_KEYS
  ) {
    const oldest = recentPlayerActivity.keys().next().value;
    if (oldest) {
      recentPlayerActivity.delete(oldest);
    }
  }
  recentPlayerActivity.set(activityKey(auth, itemKey), now);
}

function hasRecentPlayerActivity(
  auth: SimklAuth,
  itemKey: string,
  now: number,
): boolean {
  const key = activityKey(auth, itemKey);
  const last = recentPlayerActivity.get(key);
  if (last === undefined) {
    return false;
  }
  if (now - last > RECENT_PLAYER_WINDOW_MS) {
    recentPlayerActivity.delete(key);
    return false;
  }
  return true;
}

function buildProgress(currentTimeMs: number, durationMs: number): number {
  if (durationMs <= 0) {
    return 0;
  }
  const raw = (currentTimeMs / durationMs) * 100;
  const clamped = Math.min(100, Math.max(0, raw));
  return Math.round(clamped * 100) / 100;
}

function buildScrobbleBody(input: {
  ids: SimklWriteIds;
  type: ManifestReceiverTypes;
  originalIds: Partial<IDs>;
  count: MediaCount | undefined;
  progress?: number;
}): ScrobbleBody | null {
  if (isSimklMovie(input.type)) {
    return {
      ...(input.progress !== undefined && { progress: input.progress }),
      movie: { ids: input.ids },
    };
  }
  if (!input.count) {
    return null;
  }
  const episode = {
    season: input.count.season,
    number: input.count.episode,
  };
  const progress =
    input.progress !== undefined ? { progress: input.progress } : {};
  if (isSimklAnime(input.type, input.originalIds)) {
    return { ...progress, anime: { ids: input.ids }, episode };
  }
  return { ...progress, show: { ids: input.ids }, episode };
}

export async function scrobbleSimkl(
  input: {
    event: PlayerEvent;
    ids: Partial<IDs>;
    count: MediaCount | undefined;
  },
  userConfig: SimklUserSettings,
): Promise<void> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  const simklIds = buildSimklIds(input.ids);
  const itemKey = buildSimklItemKey(input.ids, input.count);
  recordPlayerActivity(userConfig.auth, itemKey, Date.now());
  const body = buildScrobbleBody({
    ids: simklIds,
    type: input.event.type,
    originalIds: input.ids,
    count: input.count,
    progress: buildProgress(input.event.currentTimeMs, input.event.durationMs),
  });
  if (!body) {
    return;
  }
  await postSimkl({
    path: `/scrobble/${input.event.action}`,
    auth: userConfig.auth,
    data: body,
  });
}

export async function checkinSimklMetaObject(
  input: {
    ids: Partial<IDs>;
    count: MediaCount | undefined;
    type: ManifestReceiverTypes;
  },
  userConfig: SimklUserSettings,
): Promise<void> {
  if (!userConfig.auth) {
    throw new Error('No user config! This should not happen!');
  }
  const simklIds = buildSimklIds(input.ids);
  const itemKey = buildSimklItemKey(input.ids, input.count);
  if (hasRecentPlayerActivity(userConfig.auth, itemKey, Date.now())) {
    return;
  }
  const body = buildScrobbleBody({
    ids: simklIds,
    type: input.type,
    originalIds: input.ids,
    count: input.count,
  });
  if (!body) {
    return;
  }
  await postSimkl({
    path: '/scrobble/checkin',
    auth: userConfig.auth,
    data: body,
  });
}
