import { server$ } from '@builder.io/qwik-city';

import type { SyncCompareView } from '~/utils/sync/all/compare';
import { compareSyncServices, toCompareView } from '~/utils/sync/all/compare';
import type { SyncProgressEvent } from '~/utils/sync/all/sync';
import { syncAllServices } from '~/utils/sync/all/sync';
import type { SyncLeadOptions } from '~/utils/sync/library-item';
import type { SyncServiceInput } from '~/utils/sync/load-library';

export const compareLibraries = server$(async function (
  inputs: SyncServiceInput[],
  options?: SyncLeadOptions,
): Promise<SyncCompareView> {
  return toCompareView(await compareSyncServices(inputs, options));
});

export const syncLibraries = server$(async function* (
  inputs: SyncServiceInput[],
  options?: SyncLeadOptions,
): AsyncGenerator<SyncProgressEvent> {
  yield* syncAllServices(inputs, options);
});
