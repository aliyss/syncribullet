import type { ImporterClient } from '~/utils/importer/importer-client';
import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogsParsed } from '~/utils/importer/types/user-settings/import-catalogs';
import { ManifestReceiverTypes } from '~/utils/manifest';
import type { IDs } from '~/utils/receiver/types/id';
import type { UserSettings } from '~/utils/receiver/types/user-settings/settings';
import type { SimklMCIT } from '~/utils/receivers/simkl/types/manifest';
import type {
  SimklMovieAddToList,
  SimklShowAddToList,
} from '~/utils/receivers/simkl/types/simkl/library';

import { syncSimklLibraryItems } from './sync';

export async function startSimklImport(
  libraryItems: {
    item: ImportCatalogsParsed<
      SimklMCIT,
      ImporterMCITypes
    >['items'][number]['diffItem'];
    catalogId: [
      SimklMCIT['receiverType'],
      SimklMCIT['receiverCatalogType'],
      SimklMCIT['receiverCatalogStatus'],
    ];
    hasBeenModified: boolean;
  }[],
  importer: ImporterClient<ImporterMCITypes>,
  auth: NonNullable<UserSettings<SimklMCIT>['auth']>,
): Promise<void> {
  const libraryItemModificationPromises: Promise<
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
      SimklShowAddToList,
    ]
  >[] = [];
  const libraryItemsToImport = libraryItems.reduce(
    (
      acc: { movies: SimklMovieAddToList[]; shows: SimklShowAddToList[] },
      item,
    ) => {
      const presetItem = {
        status: item.catalogId[2],
        ids: item.item.id,
        title: item.item.info.name,
        added_at: item.item.metadata.modified.toISOString(),
      };
      if (item.item.info.type === ManifestReceiverTypes.MOVIE) {
        acc.movies.push(presetItem);
        return acc;
      } else {
        if (!item.item.info.series) {
          acc.shows.push(presetItem);
          return acc;
        }
        if (
          (item.hasBeenModified ||
            item.item.filterPrecalculatedValues.seriesBackfillEpisodes ||
            item.item.filterPrecalculatedValues.seriesStateHasWatchCount) &&
          !item.item.filterPrecalculatedValues.seriesStateFlaggedWatched
        ) {
          const newItem = {
            ...presetItem,
            seasons: Array.apply(
              null,
              Array(item.item.info.series.season || 1),
            ).map((_, i) => ({
              number: i + 1,
              watched_at: item.item.metadata.last_watched?.toISOString(),
              episodes:
                item.item.info.series && i + 1 === item.item.info.series.season
                  ? Array.apply(null, Array(item.item.info.series.episode)).map(
                      (_, j) => ({
                        number: j + 1,
                      }),
                    )
                  : undefined,
            })),
          };
          if (item.item.filterPrecalculatedValues.seriesStateHasWatchCount) {
            libraryItemModificationPromises.push(
              importer.markedAsWatched(item.item, newItem),
            );
            return acc;
          } else {
            acc.shows.push(newItem);
            return acc;
          }
        }

        acc.shows.push(presetItem);
        return acc;
      }
    },
    { movies: [], shows: [] },
  );

  const responseItems = await Promise.all(libraryItemModificationPromises);
  for (let i = 0; i < responseItems.length; i++) {
    const [episodes, item] = responseItems[i];
    if (!episodes || episodes.length === 0) {
      libraryItemsToImport.shows.push(item);
      continue;
    }
    item.seasons = episodes.reduce(
      (acc, item) => {
        if (acc === undefined) {
          acc = [];
        }
        if (item.count.season) {
          const season = acc.find((s) => s.number === item.count.season);
          if (season) {
            season.episodes = item.count.episode
              ? [
                  ...(season.episodes || []),
                  {
                    number: item.count.episode,
                  },
                ]
              : season.episodes;
          } else {
            acc.push({
              number: item.count.season,
              episodes: item.count.episode
                ? [
                    {
                      number: item.count.episode,
                    },
                  ]
                : undefined,
            });
          }
        }
        return acc;
      },
      [] as SimklShowAddToList['seasons'],
    );
    libraryItemsToImport.shows.push(item);
  }
  const response = await syncSimklLibraryItems(auth, libraryItemsToImport);

  // const libraryResponse = await syncSimklLibraryItemsAddToLibrary(auth, {
  //   movies: libraryItemsToImport.movies
  //     .map((item) => ({
  //       ...item,
  //       to: response.added.statuses.find((x) =>
  //         compareIDs(x.request.ids, item.ids),
  //       )?.response.status,
  //     }))
  //     .filter((x) => x.to !== undefined),
  //   shows: libraryItemsToImport.shows
  //     .map((item) => ({
  //       ...item,
  //       to: response.added.statuses.find((x) =>
  //         compareIDs(x.request.ids, item.ids),
  //       )?.response.status,
  //     }))
  //     .filter((x) => x.to !== undefined),
  // });
  console.log('Watch History Sync', response);
  // console.log('Library Sync', libraryResponse);
  // TODO: handle not found items
}
