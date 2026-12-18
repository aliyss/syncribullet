import type { LibraryEvent, MediaCount, PlayerEvent } from '../events/event';
import { syncLibraryAction } from '../events/library-action';
import type { PickByArrays } from '../helpers/generics';
import { ManifestReceiverTypes } from '../manifest';
import { Receiver } from './receiver';
import {
  type ReceiverSyncEventInput,
  buildLibrarySyncCounts,
  buildPlayerProgressCount,
  canSyncReceiverEvent,
  isPlayerEventFinished,
} from './sync-event';
import type { IDSources, IDs } from './types/id';
import type { ManifestReceiverTypesMapping } from './types/manifest-types';
import type { ReceiverMCITypes } from './types/receivers';

export abstract class EventReceiverServer<
  MCIT extends ReceiverMCITypes,
> extends Receiver<MCIT> {
  abstract syncIds: Readonly<Readonly<IDSources[]>[]>;
  abstract receiverTypeMapping: ManifestReceiverTypesMapping<
    MCIT['receiverCatalogType']
  >;

  abstract _syncMetaObject(
    ids: {
      ids: PickByArrays<IDs, MCIT['syncIds']>;
      count: MediaCount | undefined;
    },
    type: MCIT['receiverCatalogType'] | undefined,
    potentialTypes: ManifestReceiverTypes,
  ): Promise<void>;

  protected usesPlayerProgress = false;

  protected async _syncPlayerEvent(
    input: ReceiverSyncEventInput<MCIT, PlayerEvent>,
  ): Promise<void> {
    const finished = isPlayerEventFinished(input.event);
    const count = buildPlayerProgressCount(input.event);
    if (!this.usesPlayerProgress) {
      if (!finished) {
        return;
      }
    } else if (!finished && !count) {
      return;
    }
    await this._syncMetaObject(
      {
        ids: input.ids as PickByArrays<IDs, MCIT['syncIds']>,
        count,
      },
      input.receiverCatalogType,
      input.potentialType,
    );
  }

  protected async _syncLibraryEvent(
    input: ReceiverSyncEventInput<MCIT, LibraryEvent>,
  ): Promise<void> {
    if (input.event.action !== 'watched') {
      await syncLibraryAction(
        this.receiverInfo.id,
        input.event,
        input.ids,
        this.userSettings,
      );
      return;
    }
    for (const count of buildLibrarySyncCounts(input.event)) {
      if (!count && input.event.type !== ManifestReceiverTypes.MOVIE) {
        continue;
      }
      await this._syncMetaObject(
        {
          ids: input.ids as PickByArrays<IDs, MCIT['syncIds']>,
          count,
        },
        input.receiverCatalogType,
        input.potentialType,
      );
    }
  }

  private canSync(
    ids: Partial<IDs>,
    potentialType: ManifestReceiverTypes,
  ): boolean {
    return canSyncReceiverEvent(
      this.getLiveSyncTypes(this.userSettings?.liveSync),
      ids,
      potentialType,
    );
  }

  public async syncMetaObject(
    ids: {
      ids: PickByArrays<IDs, MCIT['syncIds']>;
      count: MediaCount | undefined;
    },
    type: MCIT['receiverCatalogType'] | undefined,
    potentialType: ManifestReceiverTypes,
  ): Promise<void> {
    if (!this.canSync(ids.ids, potentialType)) {
      return;
    }
    return await this._syncMetaObject(ids, type, potentialType);
  }

  public async syncPlayerEvent(
    input: ReceiverSyncEventInput<MCIT, PlayerEvent>,
  ): Promise<void> {
    if (!this.canSync(input.ids, input.potentialType)) {
      return;
    }
    await this._syncPlayerEvent(input);
  }

  public async syncLibraryEvent(
    input: ReceiverSyncEventInput<MCIT, LibraryEvent>,
  ): Promise<void> {
    if (!this.canSync(input.ids, input.potentialType)) {
      return;
    }
    await this._syncLibraryEvent(input);
  }
}
