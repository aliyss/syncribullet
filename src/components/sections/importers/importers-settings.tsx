import { component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import ImportSettings from '~/components/forms/import-settings';
import StremioLogin from '~/components/forms/logins/stremio';

import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import {
  type ImporterClients,
  Importers,
} from '~/utils/importer/types/importers';
import type { ReceiverClients } from '~/utils/receiver/types/receivers';

import ImportersLoadLibrary from './importers-load-library';

export interface ImportersSettingsProps {
  currentReceiver: KnownNoSerialize<ReceiverClients>;
  currentImporter: KnownNoSerialize<ImporterClients>;
  saveFromPreAuth$: PropFunction<(importerId: Importers) => void>;
}

export enum ImportersSettingsView {
  SETTINGS = 'settings',
  LOAD_LIBRARY = 'load-library',
}

export default component$<ImportersSettingsProps>(
  ({ currentImporter, currentReceiver, saveFromPreAuth$ }) => {
    const view = useSignal<ImportersSettingsView>(
      ImportersSettingsView.SETTINGS,
    );

    const importerLibrary = useSignal<
      Awaited<ReturnType<(typeof currentImporter)['loadLibraryDiff']>>
    >([]);
    const receiverLibrary = useSignal<
      | Awaited<
          ReturnType<
            NonNullable<(typeof currentReceiver)['importer']>['loadLibraryDiff']
          >
        >
      | undefined
    >(undefined);
    const libraryDiff = useSignal<
      Awaited<
        ReturnType<NonNullable<(typeof currentImporter)['sortLibraryDiff']>>
      >
    >([]);

    return (
      <div class="flex w-full flex-col gap-6 rounded-2xl border border-outline/40 bg-surface-container-low/70 p-5 shadow-lg shadow-black/20 backdrop-blur md:p-8">
        <div class="flex flex-wrap items-center gap-3 border-b border-outline/30 pb-5">
          <span class="grid h-12 w-12 place-items-center rounded-xl bg-white/5 ring-1 ring-white/10">
            <img
              src={currentImporter.importerInfo.icon}
              alt=""
              class="h-6 w-6 object-contain"
            />
          </span>
          <div class="min-w-0 flex-1">
            <h2 class="text-xl font-semibold tracking-tight text-on-background md:text-2xl">
              From {currentImporter.importerInfo.text} to{' '}
              {currentReceiver.receiverInfo.text}
            </h2>
            <p class="text-sm text-on-surface-variant">
              Move your library between services.
            </p>
          </div>
          <span class="rounded-full border border-outline/50 px-3 py-1 text-xs text-on-surface-variant">
            Import
          </span>
        </div>
        <div class="flex w-full flex-col">
          <div class="flex w-full flex-col">
            <div class="flex w-full flex-col gap-2 text-on-background">
              {currentImporter.userSettings &&
              view.value === ImportersSettingsView.SETTINGS &&
              // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              currentImporter.importerInfo.id === Importers.STREMIO ? (
                <ImportSettings
                  currentReceiver={currentReceiver}
                  currentImporter={currentImporter}
                  updateView$={async () => {
                    const userConfig = currentReceiver.getUserConfig();
                    if (!userConfig || !userConfig.importCatalog) {
                      view.value = ImportersSettingsView.LOAD_LIBRARY;
                      return;
                    }
                    if (!currentReceiver.importer) {
                      view.value = ImportersSettingsView.LOAD_LIBRARY;
                      return;
                    }

                    importerLibrary.value =
                      await currentImporter.loadLibraryDiff(
                        userConfig.lastImportSync?.[
                          currentImporter.importerInfo.id
                        ]?.lastImport,
                      );

                    if (!importerLibrary.value.length) {
                      alert('No items left in the library to import.');
                      return;
                    }

                    receiverLibrary.value =
                      await currentReceiver.importer.loadLibraryDiff(
                        new Date(
                          Math.min(
                            ...importerLibrary.value.map((obj) =>
                              obj.metadata.modified.getTime(),
                            ),
                          ),
                        ).toISOString(),
                      );

                    libraryDiff.value = await currentImporter.sortLibraryDiff(
                      await currentImporter.filterLibraryUncalculatedDiff(
                        importerLibrary.value,
                        receiverLibrary.value,
                      ),
                      userConfig.importCatalog[currentImporter.importerInfo.id],
                      currentReceiver,
                    );

                    view.value = ImportersSettingsView.LOAD_LIBRARY;
                  }}
                />
              ) : currentImporter.userSettings &&
                view.value === ImportersSettingsView.LOAD_LIBRARY &&
                // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
                currentImporter.importerInfo.id === Importers.STREMIO ? (
                <>
                  {receiverLibrary.value ? (
                    <ImportersLoadLibrary
                      currentReceiver={currentReceiver}
                      currentImporter={currentImporter}
                      importedCatalogs={importerLibrary.value}
                      receiverCatalogItems={receiverLibrary.value}
                      libraryDiff={libraryDiff.value}
                      updateView$={(newView: ImportersSettingsView) => {
                        view.value = newView;
                        libraryDiff.value = [];
                        importerLibrary.value = [];
                        receiverLibrary.value = undefined;
                      }}
                    />
                  ) : (
                    <div class="flex flex-col gap-2 items-center pt-1 text-on-background">
                      <p class="text-sm pt-0.5">
                        Not a valid Receiver for this Importer.
                      </p>
                      <p class="text-xs">
                        This should not happen. Please report this.
                      </p>
                    </div>
                  )}
                </>
              ) : // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
              currentImporter.importerInfo.id === Importers.STREMIO ? (
                <StremioLogin
                  saveFromPreAuth$={() =>
                    saveFromPreAuth$(currentImporter.importerInfo.id)
                  }
                />
              ) : (
                <></>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  },
);
