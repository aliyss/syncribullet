import type { DeepWriteable } from '~/utils/helpers/generics';
import type { ManifestCatalogItemType } from '~/utils/manifest';
import type { ReceiverServerConfig } from '~/utils/receiver/receiver-server';
import type { Receivers } from '~/utils/receiver/types/receivers';

import type { internalIds, syncIds } from '../constants';
import type { SimklAuth } from './auth';
import type { SimklCatalogStatus } from './catalog/catalog-status';
import type { SimklCatalogType } from './catalog/catalog-type';
import type { SimklLibraryListEntry } from './simkl/library';

type SimklCatalog = ManifestCatalogItemType<
  Receivers.SIMKL,
  SimklCatalogStatus,
  SimklCatalogType
>;

export type SimklMCIT = SimklCatalog & {
  auth?: SimklAuth;
  internalIds: DeepWriteable<typeof internalIds>;
  syncIds: DeepWriteable<typeof syncIds>;
  receiverServerConfig: ReceiverServerConfig<
    SimklLibraryListEntry,
    SimklLibraryListEntry
  >;
};
