import { component$, useSignal } from '@builder.io/qwik';
import type { NoSerialize } from '@builder.io/qwik';

import { exists } from '~/utils/helpers/array';
import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { SyncCompareView } from '~/utils/sync/all/compare';
import type { SyncProgressState } from '~/utils/sync/all/sync';
import { applySyncProgressEvent } from '~/utils/sync/all/sync';
import {
  SYNC_SERVICE_NAMES,
  type SyncLeadMode,
  type SyncService,
  isSyncService,
} from '~/utils/sync/library-item';

import { compareLibraries, syncLibraries } from './library-sync-server';
import LibrarySyncStremio from './library-sync-stremio';
import type { StremioSyncAuth } from './library-sync-stremio';
import LibrarySyncTable from './library-sync-table';
import LibrarySyncLead from './library-sync/lead';
import LibrarySyncProgress from './library-sync/progress';
import {
  buildLeadOptions,
  buildLeadServices,
  buildSyncInputs,
  errorMessage,
} from './library-sync/sync-inputs';

export interface LibrarySyncProps {
  receiverClients: { [key in Receivers]: NoSerialize<ReceiverClients> };
}

export default component$<LibrarySyncProps>(({ receiverClients }) => {
  const loading = useSignal(false);
  const syncing = useSignal(false);
  const error = useSignal('');
  const compared = useSignal<SyncCompareView>();
  const syncState = useSignal<SyncProgressState>();
  const stremioAuth = useSignal<StremioSyncAuth>();
  const leadMode = useSignal<SyncLeadMode>('updated');
  const leadSource = useSignal<SyncService>();

  const connected = Object.values(receiverClients)
    .filter(exists)
    .filter(
      (receiver) =>
        isSyncService(receiver.receiverInfo.id) &&
        Boolean(receiver.getUserConfig()?.auth),
    );

  const totalChanges = (compared.value?.services ?? []).reduce(
    (sum, entry) => sum + entry.changeCount,
    0,
  );
  const serviceCount = connected.length + (stremioAuth.value ? 1 : 0);
  const leadServices = buildLeadServices(receiverClients, stremioAuth.value);

  return (
    <div class="flex w-full flex-col gap-5 rounded-2xl border border-outline/40 bg-surface-container-low/70 p-5 shadow-lg shadow-black/20 backdrop-blur md:p-8">
      <div class="flex flex-wrap items-center gap-3 border-b border-outline/30 pb-5">
        <span class="grid h-12 w-12 place-items-center rounded-xl bg-surface-container-high text-lg text-primary ring-1 ring-white/10">
          ⇄
        </span>
        <div class="min-w-0 flex-1">
          <h2 class="text-xl font-semibold tracking-tight text-on-background md:text-2xl">
            Library Sync
          </h2>
          <p class="text-sm text-on-surface-variant">
            Merge all connected libraries and push missing changes to every
            service.
          </p>
        </div>
        <span class="rounded-full border border-outline/50 px-3 py-1 text-xs text-on-surface-variant">
          AniList · Kitsu · Simkl · MDBList · Stremio
        </span>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        {connected.map((receiver) => (
          <span
            key={receiver.receiverInfo.id}
            class="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
          >
            {receiver.receiverInfo.text}
          </span>
        ))}
        {stremioAuth.value && (
          <span class="rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
            Stremio
          </span>
        )}
      </div>

      {serviceCount < 2 && (
        <p class="rounded-xl border border-outline/40 bg-surface-container-low/60 px-3 py-2 text-xs text-on-surface-variant">
          Connect at least two services to sync libraries.
        </p>
      )}

      <LibrarySyncStremio
        auth={stremioAuth.value}
        onAuthChange$={(auth) => {
          stremioAuth.value = auth;
          compared.value = undefined;
          syncState.value = undefined;
          error.value = '';
        }}
      />

      <LibrarySyncLead
        services={leadServices}
        mode={leadMode.value}
        source={leadSource.value ?? leadServices[0]}
        disabled={loading.value || syncing.value}
        onModeChange$={(mode) => {
          leadMode.value = mode;
          compared.value = undefined;
          syncState.value = undefined;
        }}
        onSourceChange$={(source) => {
          leadSource.value = source;
          compared.value = undefined;
          syncState.value = undefined;
        }}
      />

      <div class="flex flex-wrap items-center gap-2">
        <button
          type="button"
          disabled={serviceCount < 2 || loading.value || syncing.value}
          class="rounded-xl border border-primary/30 bg-primary/10 px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
          onClick$={async () => {
            const inputs = buildSyncInputs(receiverClients, stremioAuth.value);
            if (inputs.length < 2) {
              error.value = 'Connect at least two services first.';
              return;
            }
            loading.value = true;
            error.value = '';
            compared.value = undefined;
            syncState.value = undefined;
            try {
              compared.value = await compareLibraries(
                inputs,
                buildLeadOptions(leadMode.value, leadSource.value, inputs),
              );
            } catch (cause) {
              error.value = errorMessage(cause, 'Failed to compare libraries.');
            } finally {
              loading.value = false;
            }
          }}
        >
          {loading.value ? 'Comparing…' : 'Compare all libraries'}
        </button>

        <button
          type="button"
          disabled={
            serviceCount < 2 ||
            syncing.value ||
            loading.value ||
            !compared.value ||
            totalChanges === 0
          }
          class="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          onClick$={async () => {
            const inputs = buildSyncInputs(receiverClients, stremioAuth.value);
            if (inputs.length < 2) {
              error.value = 'Connect at least two services first.';
              return;
            }
            syncing.value = true;
            error.value = '';
            syncState.value = { done: 0, total: totalChanges, logs: [] };
            try {
              const stream = await syncLibraries(
                inputs,
                buildLeadOptions(leadMode.value, leadSource.value, inputs),
              );
              for await (const event of stream) {
                syncState.value = applySyncProgressEvent(
                  syncState.value,
                  event,
                );
              }
              compared.value = undefined;
            } catch (cause) {
              error.value = errorMessage(cause, 'Sync failed.');
            } finally {
              syncing.value = false;
            }
          }}
        >
          {syncing.value
            ? 'Syncing…'
            : `Sync all${totalChanges ? ` (${String(totalChanges)} changes)` : ''}`}
        </button>
      </div>

      {error.value && (
        <p
          role="alert"
          class="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
        >
          {error.value}
        </p>
      )}

      {syncState.value && <LibrarySyncProgress state={syncState.value} />}

      {compared.value && (
        <div class="flex flex-col gap-2">
          <p class="text-xs text-on-surface-variant">
            Merged {compared.value.mergedCount} items from{' '}
            {compared.value.services.length} services.
          </p>
          <div class="flex flex-wrap gap-2">
            {compared.value.services.map((entry) => (
              <span
                key={entry.service}
                class="rounded-full border border-outline/50 px-2.5 py-1 text-[11px] text-on-surface-variant"
              >
                {SYNC_SERVICE_NAMES[entry.service]}: {entry.libraryCount} items
                {entry.readOnly
                  ? ' · source only'
                  : ` · ${String(entry.changeCount)} changes${
                      entry.unsupportedCount
                        ? ` · ${String(entry.unsupportedCount)} can't sync`
                        : ''
                    }`}
              </span>
            ))}
          </div>
          {totalChanges === 0 && !compared.value.errors.length && (
            <p class="rounded-xl border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary">
              No supported changes to sync.
            </p>
          )}
        </div>
      )}

      {compared.value?.errors.map((item) => (
        <p
          key={item.service}
          role="alert"
          class="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300"
        >
          {SYNC_SERVICE_NAMES[item.service]}: {item.message}
        </p>
      ))}

      {compared.value && (
        <LibrarySyncTable
          services={compared.value.services}
          rows={compared.value.rows}
        />
      )}
    </div>
  );
});
