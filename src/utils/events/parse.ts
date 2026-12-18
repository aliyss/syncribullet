import { ManifestReceiverTypes } from '../manifest';
import { createIDsFromCatalogString } from '../receiver/types/catalog-id';
import type {
  AddonEvent,
  LibraryEventAction,
  MediaCount,
  PlayerEventAction,
} from './event';

const PLAYER_ACTIONS: ReadonlySet<string> = new Set<PlayerEventAction>([
  'start',
  'pause',
  'stop',
]);

const LIBRARY_ACTIONS: ReadonlySet<string> = new Set<LibraryEventAction>([
  'libraryAdd',
  'libraryRemove',
  'watched',
  'unwatched',
]);

const RECEIVER_TYPES: ReadonlySet<string> = new Set(
  Object.values(ManifestReceiverTypes),
);

function decode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseCount(value: string): MediaCount | undefined {
  const parsed = createIDsFromCatalogString(value);
  return parsed.count;
}

export function parseAddonEvent(
  kind: 'player' | 'library',
  catchall: string,
): AddonEvent | null {
  const path = catchall.endsWith('.json')
    ? catchall.slice(0, -'.json'.length)
    : catchall;
  const [typeRaw, idRaw, ...rest] = path.split('/');
  if (!typeRaw || !idRaw || !RECEIVER_TYPES.has(typeRaw)) {
    return null;
  }

  const type = typeRaw as ManifestReceiverTypes;
  const id = decode(idRaw);
  const parsed = createIDsFromCatalogString(id);
  if (!Object.keys(parsed.ids).length) {
    return null;
  }

  const extra = new URLSearchParams(rest.join('/'));
  const action = extra.get('action');
  if (!action) {
    return null;
  }

  if (kind === 'player') {
    if (!PLAYER_ACTIONS.has(action)) {
      return null;
    }
    const timeRaw = extra.get('currentTime');
    const durationRaw = extra.get('duration');
    if (timeRaw === null || durationRaw === null) {
      return null;
    }
    const currentTimeMs = Number(timeRaw);
    const durationMs = Number(durationRaw);
    if (
      !Number.isFinite(currentTimeMs) ||
      !Number.isFinite(durationMs) ||
      currentTimeMs < 0 ||
      durationMs < 0
    ) {
      return null;
    }
    return {
      kind,
      type,
      id,
      action: action as PlayerEventAction,
      currentTimeMs,
      durationMs,
      ids: parsed.ids,
      count: parsed.count,
    };
  }

  if (!LIBRARY_ACTIONS.has(action)) {
    return null;
  }
  const rawVideoIds = extra.get('videoId');
  const videoIds = rawVideoIds
    ? rawVideoIds
        .split(',')
        .map((value) => decode(value.trim()))
        .filter(Boolean)
    : [];
  const episodes = videoIds
    .map((videoId) => parseCount(videoId))
    .filter((value): value is MediaCount => value !== undefined);

  return {
    kind,
    type,
    id,
    action: action as LibraryEventAction,
    ids: parsed.ids,
    count: parsed.count,
    videoIds,
    episodes,
  };
}
