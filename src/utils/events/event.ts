import type { ManifestReceiverTypes } from '../manifest';
import type { IDs } from '../receiver/types/id';

export type MediaCount = {
  season: number;
  episode: number;
};

export type PlayerEventAction = 'start' | 'pause' | 'stop';

export type LibraryEventAction =
  | 'libraryAdd'
  | 'libraryRemove'
  | 'watched'
  | 'unwatched';

export type PlayerEvent = {
  kind: 'player';
  type: ManifestReceiverTypes;
  id: string;
  action: PlayerEventAction;
  currentTimeMs: number;
  durationMs: number;
  ids: Partial<IDs>;
  count: MediaCount | undefined;
};

export type LibraryEvent = {
  kind: 'library';
  type: ManifestReceiverTypes;
  id: string;
  action: LibraryEventAction;
  ids: Partial<IDs>;
  count: MediaCount | undefined;
  videoIds: string[];
  episodes: MediaCount[];
};

export type AddonEvent = PlayerEvent | LibraryEvent;
