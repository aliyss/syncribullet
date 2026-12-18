import {
  component$,
  noSerialize,
  useSignal,
  useVisibleTask$,
} from '@builder.io/qwik';
import type { NoSerialize } from '@builder.io/qwik';
import { server$, useLocation, useNavigate } from '@builder.io/qwik-city';

// Layout
import AppFooter from '~/components/layout/app-footer';
import AppHeader from '~/components/layout/app-header';
import AppSidebar from '~/components/layout/app-sidebar';
// Components
import ConfigureOverview from '~/components/sections/configure-overview';
import ConfigureWorkspace from '~/components/sections/configure-workspace';
import SendersSection from '~/components/sections/senders/senders-section';

// Utils
import { configurableReceivers } from '~/utils/connections/receivers';

import { buildClientReceiversFromUserConfigBuildMinifiedStrings } from '~/utils/config/build-client-receivers';
import { decryptCompressToUserConfigBuildMinifiedStringsResult } from '~/utils/config/build-receivers-from-url';
import {
  buildUserConfigBuildMinifiedStringsFromReceivers,
  encryptCompressFromUserConfigBuildMinifiedStrings,
} from '~/utils/config/build-url-from-receivers';
import type { UserConfigBuildMinifiedString } from '~/utils/config/user-config';
import { exists } from '~/utils/helpers/array';
// Types
import { Receivers } from '~/utils/receiver/types/receivers';
import type { ReceiverClients } from '~/utils/receiver/types/receivers';
import type { GeneralSettings } from '~/utils/settings/general';

export type ApiClientForm = {
  client_id: string;
};

export type ManifestSettingsForm = {
  catalogs: IManifestSettings['catalogs'];
};

export type ApiClientCodeForm = {
  user_code: string;
};

export interface IManifestSettings {
  catalogs: { id: string; name: string; value: boolean }[];
}

export interface ManifestSettingsInfo {
  catalogs: { id: string; name: string }[];
}

export interface CurrentReceiver {
  id: string;
  settings?: {
    info: ManifestSettingsInfo;
    data: IManifestSettings;
  };
}

export enum ReceiversActionType {
  Sync = 'Sync',
  Settings = 'Settings',
  LibrarySync = 'LibrarySync',
}

export type LibrarySyncSettingsId = 'library-sync';

export const retrieveConfig = server$(function (url: string) {
  return decryptCompressToUserConfigBuildMinifiedStringsResult(
    url,
    this.env.get('PRIVATE_ENCRYPTION_KEY') ||
      '__SECRET_DOM_DO_NOT_USE_OR_YOU_WILL_BE_FIRED',
  );
});

export const buildURL = server$(function (
  data:
    | [
        {
          [key in Receivers]?: UserConfigBuildMinifiedString<ReceiverClients>;
        },
        GeneralSettings,
      ]
    | {
        [key in Receivers]?: UserConfigBuildMinifiedString<ReceiverClients>;
      },
  useEncryptionKey: boolean = true,
) {
  return encryptCompressFromUserConfigBuildMinifiedStrings(
    data,
    useEncryptionKey
      ? this.env.get('PRIVATE_ENCRYPTION_KEY') ||
          '__SECRET_DOM_DO_NOT_USE_OR_YOU_WILL_BE_FIRED'
      : '__SECRET_DOM_DO_NOT_USE_OR_YOU_WILL_BE_FIRED',
  );
});

type ReceiverSignal = { [key in Receivers]: NoSerialize<ReceiverClients> };

export interface ConfigureProps {
  config?: string;
}

export default component$<ConfigureProps>(({ config }) => {
  const nav = useNavigate();
  const location = useLocation();

  const receivers = useSignal<ReceiverSignal>({
    [Receivers.SIMKL]: undefined,
    [Receivers.ANILIST]: undefined,
    [Receivers.KITSU]: undefined,
    [Receivers.TVTIME]: undefined,
    [Receivers.MDBLIST]: undefined,
  });

  const currentReceiver = useSignal<Receivers | null>();
  const currentViewType = useSignal<ReceiversActionType | null>();

  const syncriBulletSettings = useSignal<GeneralSettings>({});
  const syncriBulletUrl = useSignal<string | undefined>();
  const useEncryptionKey = useSignal<boolean>(true);

  useVisibleTask$(async () => {
    const assign = (source: Record<Receivers, object | undefined>) =>
      (receivers.value = Object.fromEntries(
        Object.entries(source).map(([key, value]) => [
          key,
          noSerialize(value as ReceiverClients | undefined),
        ]),
      ) as ReceiverSignal);

    if (config) {
      const configData = await retrieveConfig(config);
      const configReceivers = Array.isArray(configData.result)
        ? buildClientReceiversFromUserConfigBuildMinifiedStrings(
            configData.result[0],
          )
        : buildClientReceiversFromUserConfigBuildMinifiedStrings(
            configData.result,
          );

      useEncryptionKey.value = !configData.usedBackup;

      if (Array.isArray(configData.result)) {
        syncriBulletSettings.value = configData.result[1];
      }
      assign(configReceivers);
      return;
    }
    const configuredReceivers = configurableReceivers();
    assign(configuredReceivers);

    const settings = localStorage.getItem('syncribullet-settings');
    if (settings) {
      try {
        syncriBulletSettings.value = JSON.parse(settings);
      } catch (e) {
        console.error(e);
      }
    }

    Object.values(receivers.value).forEach((receiver) => {
      receiver?.getUserConfig();
    });
  });

  const connectedCount = Object.values(receivers.value).filter(
    (item) => item?.userSettings,
  ).length;

  const hasReceiverSettings = Object.values(receivers.value).some(
    (item) => item && item.userSettings,
  );

  return (
    <div class="flex min-h-screen flex-col">
      <AppHeader />

      <main class="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-10 md:py-14">
        <div class="flex w-full flex-col gap-6 lg:flex-row lg:gap-8">
          <AppSidebar
            receivers={receivers.value}
            activeId={
              currentViewType.value === ReceiversActionType.Settings
                ? 'syncribullet-settings'
                : currentViewType.value === ReceiversActionType.LibrarySync
                  ? 'library-sync'
                  : currentReceiver.value
            }
            onOverview$={() => {
              currentViewType.value = null;
              currentReceiver.value = null;
            }}
            onSelect$={(id, type) => {
              currentViewType.value = type;
              if (id === 'syncribullet-settings' || id === 'library-sync') {
                currentReceiver.value = null;
                return;
              }
              currentReceiver.value = id;
            }}
          />

          <div class="flex min-w-0 flex-1 flex-col gap-6">
            {currentViewType.value ? (
              <ConfigureWorkspace
                viewType={currentViewType.value}
                currentReceiver={currentReceiver.value}
                receiverClients={receivers.value}
                settings={syncriBulletSettings.value}
                updateReceiver$={() => {
                  receivers.value = {
                    ...receivers.value,
                  };
                }}
                updateSettings$={(value) => {
                  syncriBulletSettings.value = value;

                  const settings = value;
                  Object.entries(settings).forEach(([key]) => {
                    if (settings[key as keyof GeneralSettings] === undefined) {
                      delete settings[key as keyof GeneralSettings];
                      return;
                    }
                  });

                  localStorage.setItem(
                    'syncribullet-settings',
                    JSON.stringify(settings),
                  );
                }}
              />
            ) : (
              <ConfigureOverview
                receivers={receivers.value}
                connectedCount={connectedCount}
                onClick$={(id, type) => {
                  currentViewType.value = type;
                  currentReceiver.value =
                    id === 'syncribullet-settings' ? null : id;
                }}
              />
            )}

            <div id="install" class="scroll-mt-24">
              {hasReceiverSettings && (
                <SendersSection
                  url={syncriBulletUrl.value}
                  onClick$={async () => {
                    const receiverList = Object.values(receivers.value)
                      .filter(exists)
                      .filter((item) => {
                        return !!(
                          item.getLiveSyncTypes(item.userSettings?.liveSync)
                            .length +
                          item.getManifestCatalogItems(
                            item.userSettings?.catalogs?.map((x) => x.id),
                          ).length
                        );
                      });

                    const urlData =
                      buildUserConfigBuildMinifiedStringsFromReceivers(
                        receiverList,
                      );

                    let hasSettings = false;
                    const settings = syncriBulletSettings.value;
                    const keys = Object.entries(settings).filter(([key]) => {
                      if (
                        settings[key as keyof GeneralSettings] === undefined
                      ) {
                        return false;
                      }
                      return true;
                    });

                    if (keys.length) {
                      hasSettings = true;
                    }

                    const url = hasSettings
                      ? await buildURL([urlData, settings])
                      : await buildURL(urlData);

                    const host = `${location.url.host.replace(
                      'localhost',
                      '127.0.0.1',
                    )}${
                      location.url.host.endsWith('syncribullet')
                        ? '.baby-beamup.club'
                        : ''
                    }`;
                    const manifestPath = `${encodeURIComponent(url)}/manifest.json`;
                    const manifestUrl = `${location.url.protocol}//${host}/${manifestPath}`;
                    const isLocalHttp = location.url.protocol === 'http:';
                    const link = isLocalHttp
                      ? `https://web.stremio.com/#/addons?addon=${encodeURIComponent(manifestUrl)}`
                      : `stremio://${host}/${manifestPath}`;

                    console.log(link);
                    await nav(link);
                    syncriBulletUrl.value = isLocalHttp ? manifestUrl : link;
                  }}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <AppFooter />
    </div>
  );
});
