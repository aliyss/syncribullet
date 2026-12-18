import type {
  ImporterMCITypes,
  Importers,
} from '~/utils/importer/types/importers';
import type { ImportCatalogs } from '~/utils/importer/types/user-settings/import-catalogs';
import { ManifestReceiverTypes } from '~/utils/manifest';
import type { ReceiverInfo } from '~/utils/receiver/receiver';
import { IDSources } from '~/utils/receiver/types/id';
import { Receivers } from '~/utils/receiver/types/receivers';

import { defaultStremioAnimeImportCatalogs } from './default-anime-import-catalogs';
import { defaultStremioImportCatalogs } from './default-import-catalogs';
import { SimklCatalogType } from './types/catalog/catalog-type';
import type { SimklMCIT } from './types/manifest';

export const receiverInfo: ReceiverInfo<Receivers.SIMKL> = {
  id: Receivers.SIMKL,
  icon: '/icons/simkl.svg',
  text: 'Simkl',
  backgroundColour: 'bg-[#0C0F11]/60',
  borderColour: 'border-[#0C0F11]',
  liveSync: true,
  importSync: true,
};

export const internalIds = [[IDSources.SIMKL]] as const satisfies Readonly<
  Readonly<IDSources[]>[]
>;

export const syncIds = [
  [IDSources.SIMKL],
  [IDSources.IMDB],
  [IDSources.MAL],
  [IDSources.KITSU],
] as const satisfies Readonly<Readonly<IDSources[]>[]>;

export const defaultImportCatalogs: Readonly<
  Record<Importers, Readonly<ImportCatalogs<SimklMCIT, ImporterMCITypes>[]>>
> = {
  simkl: [],
  stremio: [
    ...defaultStremioImportCatalogs,
    ...defaultStremioAnimeImportCatalogs,
  ],
} as const satisfies Readonly<
  Record<Importers, Readonly<ImportCatalogs<SimklMCIT, ImporterMCITypes>[]>>
>;

export const liveSyncTypes = [
  ManifestReceiverTypes.ANIME,
  ManifestReceiverTypes.MOVIE,
  ManifestReceiverTypes.SERIES,
] as const satisfies Readonly<ManifestReceiverTypes[]>;

export const defaultLiveSyncTypes: Readonly<(typeof liveSyncTypes)[number][]> =
  liveSyncTypes;

export const receiverTypeMapping = {
  [SimklCatalogType.MOVIES]: ManifestReceiverTypes.MOVIE,
  [SimklCatalogType.SHOWS]: ManifestReceiverTypes.SERIES,
  [SimklCatalogType.ANIME]: ManifestReceiverTypes.ANIME,
};
export const receiverTypeReverseMapping = {
  [ManifestReceiverTypes.MOVIE]: SimklCatalogType.MOVIES,
  [ManifestReceiverTypes.SERIES]: SimklCatalogType.SHOWS,
  [ManifestReceiverTypes.ANIME]: SimklCatalogType.ANIME,
  [ManifestReceiverTypes.CHANNELS]: SimklCatalogType.SHOWS,
  [ManifestReceiverTypes.TV]: SimklCatalogType.SHOWS,
};
