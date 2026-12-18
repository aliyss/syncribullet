import { component$ } from '@builder.io/qwik';
import type { NoSerialize, PropFunction } from '@builder.io/qwik';

import SyncribulletTitle from '~/components/titles/syncribullet-title';

import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { SyncriBulletGeneralSettingsId } from '~/utils/settings/general';

import { ReceiversActionType } from './configure';
import ReceiversSection from './receivers/receivers-section';

export interface ConfigureOverviewProps {
  receivers: { [key in Receivers]: NoSerialize<ReceiverClients> };
  connectedCount: number;
  onClick$: PropFunction<
    (
      id: Receivers | SyncriBulletGeneralSettingsId,
      type: ReceiversActionType,
    ) => void
  >;
}

export default component$<ConfigureOverviewProps>(
  ({ receivers, connectedCount, onClick$ }) => {
    return (
      <>
        <SyncribulletTitle />
        <section class="flex flex-col gap-4">
          <div class="flex items-end justify-between gap-3">
            <div>
              <h2 class="text-lg font-semibold tracking-tight text-on-background">
                Services
              </h2>
              <p class="text-xs text-on-surface-variant">
                Connect your trackers and choose what to share.
              </p>
            </div>
            <span class="rounded-full border border-outline/50 px-2.5 py-1 text-[11px] text-on-surface-variant">
              {connectedCount} connected
            </span>
          </div>

          <ReceiversSection receivers={receivers} onClick$={onClick$} />
        </section>
      </>
    );
  },
);
