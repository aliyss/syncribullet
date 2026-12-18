import { exists } from '../helpers/array';
import { compareIDs, testMaybeAnime } from '../receiver/types/id';
import type { ImporterMCITypes } from './types/importers';
import type { ImportCatalogDataUncalculated } from './types/user-settings/import-catalogs';

export async function filterLibraryUncalculatedDiff<
  MCIT extends ImporterMCITypes,
>(
  libraryDiff1: MCIT['importData']['importCatalogDataUncalculatedType'][],
  libraryDiff2: ImportCatalogDataUncalculated<[]>[],
): Promise<
  {
    diffItem: ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
    diff2Item?: ImportCatalogDataUncalculated<[]>;
  }[]
> {
  const adjusted = libraryDiff1.map((item1) => {
    const libraryDiff2Item = libraryDiff2.find((item2) =>
      compareIDs(item1.id, item2.id),
    );
    if (!libraryDiff2Item) {
      return {
        diffItem: {
          ...item1,
          info: {
            ...item1.info,
            maybeAnime: testMaybeAnime({
              ...item1.id,
            }),
          },
        },
      };
    }
    if (libraryDiff2Item.metadata.modified > item1.metadata.modified) {
      return undefined;
    }
    if (libraryDiff2Item.filterPrecalculatedValues.moviesStateFlaggedWatched) {
      return undefined;
    }
    if (libraryDiff2Item.filterPrecalculatedValues.seriesStateFlaggedWatched) {
      return undefined;
    }

    const seriesInfo = item1.info.series;
    const fullSeriesInfo =
      item1.info.seriesFullCount ?? libraryDiff2Item.info.seriesFullCount;

    return {
      diffItem: {
        ...item1,
        id: {
          ...item1.id,
          ...libraryDiff2Item.id,
        },
        info: {
          id: libraryDiff2Item.info.id || item1.info.id,
          name: libraryDiff2Item.info.name || item1.info.name,
          type: libraryDiff2Item.info.type || item1.info.type,
          currentLibrary: libraryDiff2Item.info.currentLibrary,
          maybeAnime:
            item1.info.maybeAnime ??
            libraryDiff2Item.info.maybeAnime ??
            testMaybeAnime({
              ...item1.id,
              ...libraryDiff2Item.id,
            }),
          series: seriesInfo,
          seriesFullCount: fullSeriesInfo,
          posterUrl: item1.info.posterUrl || libraryDiff2Item.info.posterUrl,
          state: {
            importer: item1.info.state,
            mappedItem: libraryDiff2Item,
          },
        },
        filterPrecalculatedValues: {
          ...item1.filterPrecalculatedValues,
          moviesStateFlaggedDropped:
            libraryDiff2Item.filterPrecalculatedValues
              .seriesStateFlaggedDropped ??
            item1.filterPrecalculatedValues.moviesStateFlaggedDropped,
          seriesStateFlaggedDropped:
            libraryDiff2Item.filterPrecalculatedValues
              .seriesStateFlaggedDropped ??
            item1.filterPrecalculatedValues.seriesStateFlaggedDropped,
          seriesStateFlaggedOnHold:
            libraryDiff2Item.filterPrecalculatedValues
              .seriesStateFlaggedOnHold ??
            item1.filterPrecalculatedValues.seriesStateFlaggedOnHold,
        },
      },
      diff2Item: libraryDiff2Item,
    };
  });
  return adjusted.filter(exists);
}
