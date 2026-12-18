import { ManifestReceiverTypes } from '../manifest';
import type { ReceiverClient } from '../receiver/receiver-client';
import type { ReceiverMCITypes } from '../receiver/types/receivers';
import type { ImporterMCITypes } from './types/importers';
import type {
  ImportCatalogDataUncalculated,
  ImportCatalogs,
  ImportCatalogsParsed,
} from './types/user-settings/import-catalogs';

export async function sortLibraryDiff<
  RCIT extends ReceiverMCITypes,
  MCIT extends ImporterMCITypes,
>(
  libraryDiff: {
    diffItem: ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
    diff2Item?: ImportCatalogDataUncalculated<[]>;
  }[],
  settings: Readonly<ImportCatalogs<RCIT, ImporterMCITypes>[]>,
  receiver: ReceiverClient<RCIT>,
): Promise<ImportCatalogsParsed<RCIT, MCIT>[]> {
  const catalogs = receiver.manifestCatalogItems;
  const hasAnimeCatalogs = catalogs.some(
    (x) => x.type === ManifestReceiverTypes.ANIME,
  );
  return settings
    .filter((setting) => !!setting.value)
    .map((setting) => {
      const catalog = catalogs.find((x) => x.id === setting.id);

      return {
        id: setting.id,
        items: libraryDiff.filter((diff) => {
          const item = diff.diffItem;
          if (item.info.type === 'movie') {
            if (
              item.filterPrecalculatedValues.moviesStateFlaggedWatched ===
                setting.filters?.moviesStateFlaggedWatched &&
              item.filterPrecalculatedValues.moviesStateFlaggedUnwatched ===
                setting.filters.moviesStateFlaggedUnwatched &&
              item.filterPrecalculatedValues.moviesStateFlaggedDropped ===
                setting.filters.moviesStateFlaggedDropped &&
              (item.info.maybeAnime && hasAnimeCatalogs
                ? catalog?.type === ManifestReceiverTypes.ANIME
                : catalog?.type === item.info.type) &&
              setting.filters.supportsTypes.includes(item.info.type)
            ) {
              return true;
            }
          }
          if (item.info.type === 'series') {
            if (
              setting.filters?.seriesPreferStateFlaggedWatchedOverWatchCount ===
              false
            ) {
              const seriesInfo = item.info.series;
              const fullSeriesInfo = item.info.seriesFullCount;

              let flagSeriesStateFlaggedWatched =
                item.filterPrecalculatedValues.seriesStateFlaggedWatched;
              let flagSeriesStateFlaggedUnwatched =
                item.filterPrecalculatedValues.seriesStateFlaggedUnwatched;
              let flagSeriesStateHasWatchCount =
                item.filterPrecalculatedValues.seriesStateHasWatchCount;

              if (
                seriesInfo &&
                fullSeriesInfo &&
                !(
                  !flagSeriesStateFlaggedWatched &&
                  flagSeriesStateFlaggedUnwatched &&
                  flagSeriesStateHasWatchCount
                )
              ) {
                if (
                  seriesInfo.season === fullSeriesInfo.season ||
                  (seriesInfo.season || 1) <= (fullSeriesInfo.season || 1)
                ) {
                  if (seriesInfo.episode < fullSeriesInfo.episode) {
                    flagSeriesStateFlaggedWatched = false;
                    flagSeriesStateFlaggedUnwatched = true;
                    flagSeriesStateHasWatchCount = true;
                  } else if (
                    (seriesInfo.season || 1) === (fullSeriesInfo.season || 1) &&
                    seriesInfo.episode >= fullSeriesInfo.episode
                  ) {
                    flagSeriesStateFlaggedWatched = true;
                    flagSeriesStateFlaggedUnwatched = false;
                  }
                }
              }
              item.filterPrecalculatedValues.seriesStateFlaggedWatched =
                flagSeriesStateFlaggedWatched;
              item.filterPrecalculatedValues.seriesStateFlaggedUnwatched =
                flagSeriesStateFlaggedUnwatched;
              item.filterPrecalculatedValues.seriesStateHasWatchCount =
                flagSeriesStateHasWatchCount;
            }

            if (
              item.filterPrecalculatedValues.seriesStateFlaggedWatched ===
                setting.filters?.seriesStateFlaggedWatched &&
              item.filterPrecalculatedValues.seriesStateFlaggedUnwatched ===
                setting.filters.seriesStateFlaggedUnwatched &&
              item.filterPrecalculatedValues.seriesStateFlaggedDropped ===
                setting.filters.seriesStateFlaggedDropped &&
              item.filterPrecalculatedValues.seriesStateFlaggedOnHold ===
                setting.filters.seriesStateFlaggedOnHold &&
              item.filterPrecalculatedValues.seriesStateHasWatchCount ===
                setting.filters.seriesStateHasWatchCount &&
              (item.info.maybeAnime && hasAnimeCatalogs
                ? catalog?.type === ManifestReceiverTypes.ANIME
                : catalog?.type === item.info.type) &&
              setting.filters.supportsTypes.includes(item.info.type)
            ) {
              if (
                item.info.series &&
                diff.diff2Item?.info.series &&
                (item.info.series.season || 1) ===
                  (diff.diff2Item.info.series.season || 1) &&
                item.info.series.episode ===
                  diff.diff2Item.info.series.episode &&
                item.info.currentLibrary &&
                item.info.currentLibrary ===
                  receiver.getManifestCatalogIdParsed(setting.id)[2]
              ) {
                return false;
              }
              return true;
            }
          }
          return false;
        }),
      };
    });
}
