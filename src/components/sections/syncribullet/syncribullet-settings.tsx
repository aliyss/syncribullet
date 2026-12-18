import { component$ } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import SyncribulletSettingsForm from '~/components/forms/syncribullet-settings-form';

import type { GeneralSettings } from '~/utils/settings/general';

export interface SyncriBulletSettingsProps {
  currentSyncriBulletSettings: GeneralSettings;
  updateSyncriBulletSettings$: PropFunction<
    (syncriBulletSettings: GeneralSettings) => void
  >;
}

export default component$<SyncriBulletSettingsProps>(
  ({ currentSyncriBulletSettings, updateSyncriBulletSettings$ }) => {
    return (
      <div class="flex w-full flex-col gap-6 rounded-2xl border border-outline/40 bg-surface-container-low/70 p-5 shadow-lg shadow-black/20 backdrop-blur md:p-8">
        <div class="flex flex-wrap items-center gap-3 border-b border-outline/30 pb-5">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-surface-container-high ring-1 ring-white/10">
            <img src="/icons/settings.svg" alt="" class="h-5 w-5" />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="text-xl font-semibold tracking-tight text-on-background md:text-2xl">
              General Settings
            </h2>
            <p class="text-sm text-on-surface-variant">
              General behaviour of the addon.
            </p>
          </div>
        </div>

        <SyncribulletSettingsForm
          currentSettings={currentSyncriBulletSettings}
          updateSettings$={updateSyncriBulletSettings$}
        />
      </div>
    );
  },
);
