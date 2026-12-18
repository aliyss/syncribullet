import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogs } from '~/utils/importer/types/user-settings/import-catalogs';
import { ManifestReceiverTypes } from '~/utils/manifest';

import type { SimklMCIT } from './types/manifest';

export const defaultStremioAnimeImportCatalogs: Readonly<
  ImportCatalogs<SimklMCIT, ImporterMCITypes>[]
> = [
  {
    id: 'syncribullet-simkl-anime-watching',
    value: true,
    filters: {
      moviesStateFlaggedWatched: null,
      moviesStateFlaggedUnwatched: null,
      moviesStateFlaggedDropped: null,
      seriesStateFlaggedWatched: false,
      seriesStateFlaggedUnwatched: true,
      seriesStateFlaggedDropped: false,
      seriesStateFlaggedOnHold: false,
      seriesStateHasWatchCount: true,
      seriesPreferStateFlaggedWatchedOverWatchCount: false,
      seriesUseCinemetaComparison: true,
      seriesBackfillEpisodes: true,
      supportsTypes: [
        ManifestReceiverTypes.SERIES,
        ManifestReceiverTypes.MOVIE,
      ],
    },
  },
  {
    id: 'syncribullet-simkl-anime-plantowatch',
    value: true,
    filters: {
      moviesStateFlaggedWatched: false,
      moviesStateFlaggedUnwatched: true,
      moviesStateFlaggedDropped: false,
      seriesStateFlaggedWatched: false,
      seriesStateFlaggedUnwatched: true,
      seriesStateFlaggedDropped: false,
      seriesStateFlaggedOnHold: false,
      seriesStateHasWatchCount: false,
      seriesPreferStateFlaggedWatchedOverWatchCount: false,
      seriesUseCinemetaComparison: false,
      seriesBackfillEpisodes: false,
      supportsTypes: [
        ManifestReceiverTypes.SERIES,
        ManifestReceiverTypes.MOVIE,
      ],
    },
  },
  {
    id: 'syncribullet-simkl-anime-completed',
    value: true,
    filters: {
      moviesStateFlaggedWatched: true,
      moviesStateFlaggedUnwatched: false,
      moviesStateFlaggedDropped: false,
      seriesStateFlaggedWatched: true,
      seriesStateFlaggedUnwatched: false,
      seriesStateFlaggedDropped: false,
      seriesStateFlaggedOnHold: false,
      seriesStateHasWatchCount: null,
      seriesPreferStateFlaggedWatchedOverWatchCount: false,
      seriesUseCinemetaComparison: false,
      seriesBackfillEpisodes: true,
      supportsTypes: [
        ManifestReceiverTypes.SERIES,
        ManifestReceiverTypes.MOVIE,
      ],
    },
  },
  {
    id: 'syncribullet-simkl-anime-hold',
    value: true,
    filters: {
      moviesStateFlaggedWatched: false,
      moviesStateFlaggedUnwatched: true,
      moviesStateFlaggedDropped: null,
      seriesStateFlaggedWatched: false,
      seriesStateFlaggedUnwatched: true,
      seriesStateFlaggedDropped: false,
      seriesStateFlaggedOnHold: true,
      seriesStateHasWatchCount: true,
      seriesPreferStateFlaggedWatchedOverWatchCount: false,
      seriesUseCinemetaComparison: true,
      seriesBackfillEpisodes: true,
      supportsTypes: [
        ManifestReceiverTypes.SERIES,
        ManifestReceiverTypes.MOVIE,
      ],
    },
  },
  {
    id: 'syncribullet-simkl-anime-dropped',
    value: true,
    filters: {
      moviesStateFlaggedWatched: false,
      moviesStateFlaggedUnwatched: true,
      moviesStateFlaggedDropped: true,
      seriesStateFlaggedWatched: false,
      seriesStateFlaggedUnwatched: true,
      seriesStateFlaggedDropped: true,
      seriesStateFlaggedOnHold: false,
      seriesStateHasWatchCount: true,
      seriesPreferStateFlaggedWatchedOverWatchCount: false,
      seriesUseCinemetaComparison: true,
      seriesBackfillEpisodes: true,
      supportsTypes: [
        ManifestReceiverTypes.SERIES,
        ManifestReceiverTypes.MOVIE,
      ],
    },
  },
];
