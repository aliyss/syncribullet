import { component$ } from '@builder.io/qwik';
import type { NoSerialize, PropFunction } from '@builder.io/qwik';

import { exists } from '~/utils/helpers/array';
import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { SyncriBulletGeneralSettingsId } from '~/utils/settings/general';

import {
  type LibrarySyncSettingsId,
  ReceiversActionType,
} from '../sections/configure';

export interface AppSidebarProps {
  receivers: { [key in Receivers]: NoSerialize<ReceiverClients> };
  activeId?:
    | Receivers
    | SyncriBulletGeneralSettingsId
    | LibrarySyncSettingsId
    | null;
  onOverview$: PropFunction<() => void>;
  onSelect$: PropFunction<
    (
      id: Receivers | SyncriBulletGeneralSettingsId | LibrarySyncSettingsId,
      type: ReceiversActionType,
    ) => void
  >;
}

export default component$<AppSidebarProps>(
  ({ receivers, activeId, onOverview$, onSelect$ }) => {
    const itemClass = (active: boolean) =>
      `group flex shrink-0 items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-all duration-200 lg:w-full lg:shrink ${
        active
          ? 'border-primary/30 bg-primary/10 text-on-background shadow-sm shadow-primary/10'
          : 'border-transparent text-on-surface-variant hover:border-outline/40 hover:bg-surface-container-high/60 hover:text-on-surface'
      }`;

    return (
      <aside class="flex w-full shrink-0 flex-col gap-3 lg:sticky lg:top-[5.5rem] lg:w-64 lg:self-start">
        <p class="hidden px-2 text-[11px] font-semibold tracking-[0.18em] text-outline uppercase lg:block">
          Workspace
        </p>

        <nav class="flex w-full gap-1.5 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
          <button
            type="button"
            onClick$={onOverview$}
            class={itemClass(!activeId)}
          >
            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface-container-high text-xs text-on-surface-variant ring-1 ring-white/10">
              ⌂
            </span>
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-sm font-medium whitespace-nowrap">
                Overview
              </span>
              <span class="hidden text-[11px] text-outline lg:block">
                All services
              </span>
            </span>
          </button>

          {Object.values(receivers)
            .filter(exists)
            .map((item) => {
              const active = activeId === item.receiverInfo.id;
              return (
                <button
                  key={item.receiverInfo.id}
                  type="button"
                  onClick$={() =>
                    onSelect$(item.receiverInfo.id, ReceiversActionType.Sync)
                  }
                  class={itemClass(active)}
                >
                  <span
                    class={`grid h-7 w-7 shrink-0 place-items-center rounded-lg ring-1 ring-white/10 ${
                      item.userSettings
                        ? 'bg-primary/10'
                        : 'bg-surface-container-high'
                    }`}
                  >
                    <img
                      src={item.receiverInfo.icon}
                      alt=""
                      width="16"
                      height="16"
                      class="h-4 w-4 object-contain"
                    />
                  </span>
                  <span class="flex min-w-0 flex-col">
                    <span class="truncate text-sm font-medium whitespace-nowrap">
                      {item.receiverInfo.text}
                    </span>
                    <span
                      class={`hidden text-[11px] lg:block ${
                        item.userSettings ? 'text-primary' : 'text-outline'
                      }`}
                    >
                      {item.userSettings ? 'Connected' : 'Not connected'}
                    </span>
                  </span>
                  {item.userSettings && (
                    <span class="ml-auto hidden h-1.5 w-1.5 shrink-0 rounded-full bg-primary lg:block" />
                  )}
                </button>
              );
            })}

          <button
            type="button"
            onClick$={() =>
              onSelect$('library-sync', ReceiversActionType.LibrarySync)
            }
            class={itemClass(activeId === 'library-sync')}
          >
            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface-container-high text-sm text-primary ring-1 ring-white/10">
              ⇄
            </span>
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-sm font-medium whitespace-nowrap">
                Library Sync
              </span>
              <span class="hidden text-[11px] text-outline lg:block">
                Compare libraries
              </span>
            </span>
          </button>

          <button
            type="button"
            onClick$={() =>
              onSelect$('syncribullet-settings', ReceiversActionType.Settings)
            }
            class={itemClass(activeId === 'syncribullet-settings')}
          >
            <span class="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-surface-container-high ring-1 ring-white/10">
              <img src="/icons/settings.svg" alt="" class="h-3.5 w-3.5" />
            </span>
            <span class="flex min-w-0 flex-col">
              <span class="truncate text-sm font-medium whitespace-nowrap">
                General
              </span>
              <span class="hidden text-[11px] text-outline lg:block">
                Addon behaviour
              </span>
            </span>
          </button>
        </nav>

        <a
          href="#install"
          class="mt-1 hidden rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/10 via-transparent to-transparent p-4 transition-colors hover:border-primary/40 lg:block"
        >
          <p class="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            Step 2
          </p>
          <p class="mt-1 text-sm font-medium text-on-background">
            Install in Stremio
          </p>
          <p class="mt-0.5 text-xs text-on-surface-variant">
            Jump to the install link →
          </p>
        </a>
      </aside>
    );
  },
);
