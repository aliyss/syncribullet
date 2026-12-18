import type { NoSerialize } from '@builder.io/qwik';

import { exists } from '~/utils/helpers/array';
import { Importers } from '~/utils/importer/types/importers';
import type {
  ReceiverClients,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { SyncServiceOutcome } from '~/utils/sync/all/sync';
import type {
  SyncLeadMode,
  SyncLeadOptions,
  SyncService,
} from '~/utils/sync/library-item';
import { SYNC_SERVICE_NAMES, isSyncService } from '~/utils/sync/library-item';
import type {
  SyncServiceConfig,
  SyncServiceInput,
} from '~/utils/sync/load-library';

import type { StremioSyncAuth } from '../library-sync-stremio';

export function errorMessage(cause: unknown, fallback: string): string {
  const message = (cause as Error).message;
  if (!message) {
    return fallback;
  }
  if (message === 'Network Error' || message === 'Failed to fetch') {
    return `${fallback} Check your connection and try again.`;
  }
  return message;
}

export function buildSyncInputs(
  receiverClients: { [key in Receivers]: NoSerialize<ReceiverClients> },
  stremioAuth?: StremioSyncAuth,
): SyncServiceInput[] {
  const inputs: SyncServiceInput[] = Object.values(receiverClients)
    .filter(exists)
    .flatMap((receiver): SyncServiceInput[] => {
      const service = receiver.receiverInfo.id;
      const config = receiver.getUserConfig();
      if (!isSyncService(service) || !config?.auth) {
        return [];
      }
      return [{ service, config: config as SyncServiceConfig }];
    });
  if (stremioAuth) {
    inputs.push({
      service: Importers.STREMIO,
      config: { auth: stremioAuth },
    });
  }
  return inputs;
}

export function buildLeadServices(
  receiverClients: { [key in Receivers]: NoSerialize<ReceiverClients> },
  stremioAuth?: StremioSyncAuth,
): SyncService[] {
  const services = Object.values(receiverClients)
    .filter(exists)
    .flatMap((receiver): SyncService[] => {
      const service = receiver.receiverInfo.id;
      if (!isSyncService(service) || !receiver.getUserConfig()?.auth) {
        return [];
      }
      return [service];
    });
  if (stremioAuth) {
    services.push(Importers.STREMIO);
  }
  return services;
}

export function buildLeadOptions(
  mode: SyncLeadMode,
  source: SyncService | undefined,
  inputs: SyncServiceInput[],
): SyncLeadOptions {
  const selected = inputs.some((input) => input.service === source)
    ? source
    : inputs[0]?.service;
  return {
    mode,
    source: mode === 'source' ? selected : undefined,
  };
}

export function formatOutcome(outcome: SyncServiceOutcome): string {
  const name = SYNC_SERVICE_NAMES[outcome.service];
  if (!outcome.total) {
    return `${name}: already in sync.`;
  }
  const parts = [`${name}: synced ${outcome.synced} of ${outcome.total}.`];
  if (outcome.skipped.length) {
    parts.push(`Skipped: ${outcome.skipped.slice(0, 3).join(' | ')}`);
  }
  if (outcome.failed.length) {
    parts.push(`Failed: ${outcome.failed.slice(0, 3).join(' | ')}`);
  }
  return parts.join(' ');
}
