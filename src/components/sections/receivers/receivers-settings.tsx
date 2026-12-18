import { component$ } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import AnilistLogin from '~/components/forms/logins/anilist';
import KitsuLogin from '~/components/forms/logins/kitsu';
import MdblistLogin from '~/components/forms/logins/mdblist';
import SimklLogin from '~/components/forms/logins/simkl';
import TvtimeLogin from '~/components/forms/logins/tvtime';
import ManifestSettings from '~/components/forms/manifest-settings';

import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import {
  type ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';

export interface ReceiversSettingsProps {
  currentReceiver: KnownNoSerialize<ReceiverClients>;
  updateReceiver$: PropFunction<() => void>;
}

export default component$<ReceiversSettingsProps>(
  ({ currentReceiver, updateReceiver$ }) => {
    return (
      <div class="flex w-full flex-col gap-6 rounded-2xl border border-outline/40 bg-surface-container-low/70 p-5 shadow-lg shadow-black/20 backdrop-blur md:p-8">
        <div class="flex flex-wrap items-center gap-3 border-b border-outline/30 pb-5">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
            <img
              src={currentReceiver.receiverInfo.icon}
              alt=""
              class="h-6 w-6 object-contain"
            />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="text-xl font-semibold tracking-tight text-on-background md:text-2xl">
              {currentReceiver.receiverInfo.text}
            </h2>
            <p class="text-sm text-on-surface-variant">
              {currentReceiver.userSettings
                ? 'Choose what the addon exposes for this service.'
                : 'Sign in to connect this service.'}
            </p>
          </div>
          {currentReceiver.userSettings && (
            <span class="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
              <span class="h-1.5 w-1.5 rounded-full bg-primary" />
              Connected
            </span>
          )}
        </div>

        <div class="flex w-full flex-col">
          {currentReceiver.userSettings &&
          currentReceiver.receiverInfo.id === Receivers.SIMKL ? (
            <ManifestSettings
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : currentReceiver.userSettings &&
            currentReceiver.receiverInfo.id === Receivers.ANILIST ? (
            <ManifestSettings
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : currentReceiver.userSettings &&
            currentReceiver.receiverInfo.id === Receivers.KITSU ? (
            <ManifestSettings
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : currentReceiver.userSettings &&
            currentReceiver.receiverInfo.id === Receivers.TVTIME ? (
            <ManifestSettings
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : currentReceiver.userSettings &&
            currentReceiver.receiverInfo.id === Receivers.MDBLIST ? (
            <ManifestSettings
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : currentReceiver.receiverInfo.id === 'simkl' ? (
            <SimklLogin />
          ) : currentReceiver.receiverInfo.id === 'anilist' ? (
            <AnilistLogin />
          ) : currentReceiver.receiverInfo.id === 'kitsu' ? (
            <KitsuLogin />
          ) : // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
          currentReceiver.receiverInfo.id === 'tvtime' ? (
            <TvtimeLogin />
          ) : currentReceiver.receiverInfo.id === 'mdblist' ? (
            <MdblistLogin
              currentReceiver={currentReceiver}
              updateReceiver$={updateReceiver$}
            />
          ) : (
            <></>
          )}
        </div>
      </div>
    );
  },
);
