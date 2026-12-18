import {
  $,
  component$,
  noSerialize,
  useSignal,
  useTask$,
} from '@builder.io/qwik';
import type { NoSerialize } from '@builder.io/qwik';

import { configurableImporters } from '~/utils/connections/importers';

import { preauthString } from '~/utils/auth/preauth';
import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import { Importers } from '~/utils/importer/types/importers';
import type { ImporterClients } from '~/utils/importer/types/importers';
import type { ReceiverClients } from '~/utils/receiver/types/receivers';

import ImportersSettings from '../../importers/importers-settings';

export interface ReceiversImportSyncSettingsProps {
  currentReceiver: KnownNoSerialize<ReceiverClients>;
}
export default component$<ReceiversImportSyncSettingsProps>(
  ({ currentReceiver }) => {
    const importers = useSignal<{
      [key in Importers]: NoSerialize<ImporterClients>;
    }>({
      [Importers.STREMIO]: undefined,
      [Importers.SIMKL]: undefined,
    });

    const currentImporter = useSignal<Importers>(Importers.STREMIO);
    const updateImporters = $(() => {
      const configuredImporters = configurableImporters();
      importers.value = {
        [Importers.STREMIO]: noSerialize(
          configuredImporters[Importers.STREMIO],
        ),
        [Importers.SIMKL]: noSerialize(configuredImporters[Importers.SIMKL]),
      };

      Object.values(importers.value).forEach((importer) => {
        importer?.getUserConfig();
        if (
          currentReceiver.receiverInfo.id.toString() ===
          importer?.importerInfo.id.toString()
        ) {
          currentReceiver.importer = importer;
        }
      });
    });

    useTask$(() => {
      updateImporters();
    });

    const saveFromPreAuth = $((importerId: Importers) => {
      const preAuth = preauthString(importerId);
      const preAuthStringData = localStorage.getItem(preAuth);
      if (preAuth) {
        const preAuthData = JSON.parse(preAuthStringData || '{}');
        if (preAuthData && preAuthData.authKey) {
          importers.value[importerId]?.setUserConfig({
            auth: preAuthData,
          });
          localStorage.removeItem(preAuth);
          updateImporters();
        }
      }
    });

    if (!currentReceiver.receiverInfo.importSync) {
      return (
        <div class="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-outline/50 bg-surface-container-low/40 p-8 text-center">
          <span class="grid h-12 w-12 place-items-center rounded-2xl bg-surface-container-high text-xl text-primary">
            ↓
          </span>
          <p class="text-sm font-medium text-on-background">
            Import Sync is not available for this receiver.
          </p>
          <p class="text-xs text-on-surface-variant">
            Use a receiver that supports importing to move your library.
          </p>
        </div>
      );
    }

    return (
      <div>
        {importers.value[currentImporter.value] && (
          <ImportersSettings
            currentReceiver={currentReceiver}
            currentImporter={importers.value[currentImporter.value]!}
            saveFromPreAuth$={(id) => {
              saveFromPreAuth(id);
            }}
          />
        )}
      </div>
    );
  },
);
