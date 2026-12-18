import { ReceiverClient } from '~/utils/receiver/receiver-client';

import { defaultCatalogs, manifestCatalogItems } from './catalog-items';
import {
  defaultImportCatalogs,
  defaultLiveSyncTypes,
  liveSyncTypes,
  receiverInfo,
  receiverTypeMapping,
  receiverTypeReverseMapping,
} from './constants';
import type { SimklMCIT } from './types/manifest';

export class SimklClientReceiver extends ReceiverClient<SimklMCIT> {
  receiverInfo = receiverInfo;
  manifestCatalogItems = manifestCatalogItems;

  defaultCatalogs = defaultCatalogs;
  defaultImportCatalogs = defaultImportCatalogs;
  liveSyncTypes = liveSyncTypes;
  defaultLiveSyncTypes = defaultLiveSyncTypes;

  receiverTypeMapping = receiverTypeMapping;
  receiverTypeReverseMapping = receiverTypeReverseMapping;
}
