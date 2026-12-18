import { component$ } from '@builder.io/qwik';
import type { NoSerialize, PropFunction } from '@builder.io/qwik';

import { exists } from '~/utils/helpers/array';
import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { SyncriBulletGeneralSettingsId } from '~/utils/settings/general';

import { ReceiversActionType } from '../configure';

export interface ReceiversSectionProps {
  receivers: { [key in Receivers]: NoSerialize<ReceiverClients> };
  onClick$: PropFunction<
    (
      id: Receivers | SyncriBulletGeneralSettingsId,
      type: ReceiversActionType,
    ) => void
  >;
}

export default component$<ReceiversSectionProps>(({ receivers, onClick$ }) => {
  return (
    <div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {Object.values(receivers)
        .filter(exists)
        .map((item) => {
          const connected = !!item.userSettings;

          return (
            <button
              key={item.receiverInfo.id}
              onClick$={() =>
                onClick$(item.receiverInfo.id, ReceiversActionType.Sync)
              }
              class={`group flex w-full items-center gap-3 rounded-2xl border bg-gradient-to-br from-surface-container-low/80 to-surface-container/40 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-black/20 ${
                connected ? 'border-primary/30' : 'border-outline/40'
              }`}
            >
              <span
                class={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ring-1 ring-white/10 ${
                  connected ? 'bg-primary/10' : 'bg-white/5'
                }`}
              >
                <img
                  src={item.receiverInfo.icon}
                  alt=""
                  width="24"
                  height="24"
                  class="h-6 w-6 object-contain"
                />
              </span>
              <span class="flex min-w-0 flex-1 flex-col">
                <span class="truncate text-sm font-semibold text-on-background">
                  {item.receiverInfo.text}
                </span>
                <span
                  class={`mt-0.5 flex items-center gap-1.5 text-xs ${
                    connected ? 'text-primary' : 'text-on-surface-variant'
                  }`}
                >
                  <span
                    class={`h-1.5 w-1.5 rounded-full ${
                      connected ? 'bg-primary' : 'bg-outline'
                    }`}
                  />
                  {connected ? 'Connected' : 'Not connected'}
                </span>
              </span>
              <span class="text-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:text-primary">
                →
              </span>
            </button>
          );
        })}

      <button
        onClick$={() =>
          onClick$('syncribullet-settings', ReceiversActionType.Settings)
        }
        class="group flex w-full items-center gap-3 rounded-2xl border border-dashed border-outline/50 bg-surface-container-low/40 p-4 text-left transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-black/20"
      >
        <span class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-surface-container-high ring-1 ring-white/10">
          <img src="/icons/settings.svg" alt="" class="h-5 w-5" />
        </span>
        <span class="flex min-w-0 flex-1 flex-col">
          <span class="truncate text-sm font-semibold text-on-background">
            General Settings
          </span>
          <span class="mt-0.5 text-xs text-on-surface-variant">
            Addon behaviour
          </span>
        </span>
        <span class="text-on-surface-variant transition-transform group-hover:translate-x-0.5 group-hover:text-primary">
          →
        </span>
      </button>
    </div>
  );
});
