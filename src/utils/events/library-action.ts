import type { IDs } from '../receiver/types/id';
import { Receivers } from '../receiver/types/receivers';
import { syncAnilistLibraryEvent } from '../receivers/anilist/api/library-event';
import type { AnilistUserSettings } from '../receivers/anilist/types/user-settings';
import { syncKitsuLibraryEvent } from '../receivers/kitsu/api/library-event';
import type { KitsuUserSettings } from '../receivers/kitsu/types/user-settings';
import { syncMDBListLibraryEvent } from '../receivers/mdblist/api/library-event';
import type { MDBListUserSettings } from '../receivers/mdblist/types/user-settings';
import type { LibraryEvent } from './event';

export type LibraryActionConfig =
  | AnilistUserSettings
  | KitsuUserSettings
  | MDBListUserSettings;

export async function syncLibraryAction(
  receiver: string,
  event: LibraryEvent,
  ids: Partial<IDs>,
  config: unknown,
): Promise<void> {
  if (event.action === 'watched') {
    return;
  }
  switch (receiver) {
    case Receivers.ANILIST:
      await syncAnilistLibraryEvent(event, ids, config as AnilistUserSettings);
      return;
    case Receivers.KITSU:
      await syncKitsuLibraryEvent(event, ids, config as KitsuUserSettings);
      return;
    case Receivers.MDBLIST:
      await syncMDBListLibraryEvent(event, ids, config as MDBListUserSettings);
      return;
    default:
      return;
  }
}
