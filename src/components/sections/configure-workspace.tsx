import { component$ } from '@builder.io/qwik';
import type { NoSerialize, PropFunction } from '@builder.io/qwik';

import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { GeneralSettings } from '~/utils/settings/general';

import { ReceiversActionType } from './configure';
import LibrarySync from './library-sync';
import ReceiversSettings from './receivers/receivers-settings';
import SyncribulletSettings from './syncribullet/syncribullet-settings';

export interface ConfigureWorkspaceProps {
  viewType: ReceiversActionType;
  currentReceiver?: Receivers | null;
  receiverClients: { [key in Receivers]: NoSerialize<ReceiverClients> };
  settings: GeneralSettings;
  updateReceiver$: PropFunction<() => void>;
  updateSettings$: PropFunction<(settings: GeneralSettings) => void>;
}

export default component$<ConfigureWorkspaceProps>(
  ({
    viewType,
    currentReceiver,
    receiverClients,
    settings,
    updateReceiver$,
    updateSettings$,
  }) => {
    const selected =
      viewType === ReceiversActionType.Sync && currentReceiver
        ? receiverClients[currentReceiver]
        : undefined;

    return (
      <section class="flex flex-col gap-4">
        {viewType === ReceiversActionType.LibrarySync ? (
          <LibrarySync receiverClients={receiverClients} />
        ) : viewType === ReceiversActionType.Sync ? (
          selected ? (
            <ReceiversSettings
              currentReceiver={selected as KnownNoSerialize<ReceiverClients>}
              updateReceiver$={updateReceiver$}
            />
          ) : (
            <div class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline/50 bg-surface-container-low/40 p-8 text-center">
              <p class="text-sm font-medium text-on-background">
                Select a service
              </p>
              <p class="text-xs text-on-surface-variant">
                Pick a receiver to connect it or change its settings.
              </p>
            </div>
          )
        ) : (
          <SyncribulletSettings
            currentSyncriBulletSettings={settings}
            updateSyncriBulletSettings$={updateSettings$}
          />
        )}
      </section>
    );
  },
);
