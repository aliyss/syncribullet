import type { ReceiverClient } from '../receiver/receiver-client';
import type { IDs } from '../receiver/types/id';
import type { ReceiverMCITypes } from '../receiver/types/receivers';
import type { UserSettings as ReceiverUserSettings } from '../receiver/types/user-settings/settings';
import { filterLibraryUncalculatedDiff } from './filter-library-diff';
import { sortLibraryDiff } from './sort-library-diff';
import type {
  AllImporters,
  ImporterMCITypes,
  Importers,
} from './types/importers';
import type {
  ImportCatalogDataUncalculated,
  ImportCatalogs,
  ImportCatalogsParsed,
} from './types/user-settings/import-catalogs';
import type { UserSettings } from './types/user-settings/settings';

export interface ImporterInfoBase<R extends AllImporters> {
  id: R;
  text: string;
}

export interface ImporterInfo<R extends Importers> extends ImporterInfoBase<R> {
  icon: string;
  backgroundColour: string;
  borderColour: string;
}

export abstract class ImporterBase<R extends AllImporters> {
  public abstract importerInfo: R extends Importers
    ? ImporterInfo<R>
    : ImporterInfoBase<R>;
}

export abstract class Importer<
  MCIT extends ImporterMCITypes,
> extends ImporterBase<MCIT['importerType']> {
  public userSettings: UserSettings<MCIT> | null = null;

  public _setUserConfig(userSettings: Importer<MCIT>['userSettings']): void {
    this.userSettings = userSettings;
  }

  abstract setUserConfig(userSettings: Importer<MCIT>['userSettings']): void;

  abstract _loadLibraryDiff(
    lastImport?: string,
  ): Promise<MCIT['importData']['preImportCatalogLibraryItem'][]>;

  abstract _startImport<T extends ReceiverMCITypes>(
    libraryItems: {
      item: ImportCatalogsParsed<
        T,
        ImporterMCITypes
      >['items'][number]['diffItem'];
      catalogId: [
        T['receiverType'],
        T['receiverCatalogType'],
        T['receiverCatalogStatus'],
      ];
      hasBeenModified: boolean;
    }[],
    importer: Importer<ImporterMCITypes>,
    auth: NonNullable<ReceiverUserSettings<T>['auth']>,
  ): Promise<void>;

  async startImport<T extends ReceiverMCITypes>(
    libraryItems: {
      item: ImportCatalogsParsed<
        T,
        ImporterMCITypes
      >['items'][number]['diffItem'];
      catalogId: [
        T['receiverType'],
        T['receiverCatalogType'],
        T['receiverCatalogStatus'],
      ];
      originalCatalogId: ImportCatalogsParsed<T, ImporterMCITypes>['id'];
      hasBeenModified: boolean;
    }[],
    userConfig: ReceiverUserSettings<T>,
    importer: Importer<ImporterMCITypes>,
  ): Promise<void> {
    if (!userConfig.importCatalog) {
      throw new Error('No import catalog');
    }
    if (!userConfig.auth) {
      throw new Error('No auth provided');
    }
    for (let i = 0; i < libraryItems.length; i++) {
      const item = libraryItems[i].item;
      const catalog = userConfig.importCatalog[importer.importerInfo.id].find(
        (x) => x.id === libraryItems[i].originalCatalogId,
      );
      item.filterPrecalculatedValues = {
        ...item.filterPrecalculatedValues,
        ...catalog?.filters,
      };
    }
    this._startImport(libraryItems, importer, userConfig.auth);
  }

  abstract _convertFromImportCatalogLibraryItem(
    data: MCIT['importData']['preImportCatalogLibraryItem'],
  ): Promise<MCIT['importData']['importCatalogDataUncalculatedType']>;

  async loadLibraryDiff(
    lastImport?: string,
  ): Promise<MCIT['importData']['importCatalogDataUncalculatedType'][]> {
    const libraryDiff = await this._loadLibraryDiff(lastImport);
    return await Promise.all(
      libraryDiff.map((item) =>
        this._convertFromImportCatalogLibraryItem(item),
      ),
    );
  }

  abstract markedAsWatched<T>(
    item: ImportCatalogsParsed<
      ReceiverMCITypes,
      MCIT
    >['items'][number]['diffItem'],
    presetItem: T,
  ): Promise<
    [
      (
        | {
            ids: Partial<IDs>;
            count: {
              season: number;
              episode: number;
            };
          }[]
        | undefined
      ),
      T,
    ]
  >;

  async filterLibraryUncalculatedDiff(
    libraryDiff1: MCIT['importData']['importCatalogDataUncalculatedType'][],
    libraryDiff2: ImportCatalogDataUncalculated<[]>[],
  ): Promise<
    {
      diffItem: ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
      diff2Item?: ImportCatalogDataUncalculated<[]>;
    }[]
  > {
    return filterLibraryUncalculatedDiff<MCIT>(libraryDiff1, libraryDiff2);
  }

  async sortLibraryDiff<RCIT extends ReceiverMCITypes>(
    libraryDiff: {
      diffItem: ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
      diff2Item?: ImportCatalogDataUncalculated<[]>;
    }[],
    settings: Readonly<ImportCatalogs<RCIT, ImporterMCITypes>[]>,
    receiver: ReceiverClient<RCIT>,
  ): Promise<ImportCatalogsParsed<RCIT, MCIT>[]> {
    return sortLibraryDiff<RCIT, MCIT>(libraryDiff, settings, receiver);
  }
}
