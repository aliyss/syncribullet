import { getSimklLibraryItems } from '~/utils/importers/simkl/api/library-items';
import { ManifestReceiverTypes } from '~/utils/manifest';
import { Receivers } from '~/utils/receiver/types/receivers';
import { convertToInternalIds } from '~/utils/receivers/simkl/meta/id';
import type { SimklCatalogStatus } from '~/utils/receivers/simkl/types/catalog/catalog-status';
import type { SimklUserSettings } from '~/utils/receivers/simkl/types/user-settings';

import type { SyncLibraryItem, SyncStatus } from '../library-item';

const STATUS_MAP: Record<SimklCatalogStatus, SyncStatus> = {
  watching: 'watching',
  plantowatch: 'planned',
  completed: 'completed',
  hold: 'paused',
  dropped: 'dropped',
};

function parseLastEpisode(value: string | null): number {
  const match = value?.match(/E(\d+)/i);
  return match ? parseInt(match[1], 10) : 0;
}

function posterUrl(poster?: string): string | undefined {
  return poster ? `https://simkl.in/posters/${poster}_0.jpg` : undefined;
}

export async function loadSimklLibrary(
  config: SimklUserSettings,
): Promise<SyncLibraryItem[]> {
  const entries = await getSimklLibraryItems(config.auth);

  return entries.map((data) => {
    if ('movie' in data) {
      const ids = convertToInternalIds(data.movie.ids);
      return {
        service: Receivers.SIMKL,
        ids,
        title: data.movie.title || `Simkl ${String(ids.simkl ?? '')}`,
        type: ManifestReceiverTypes.MOVIE,
        status: STATUS_MAP[data.status],
        progress: data.status === 'completed' ? 1 : 0,
        updatedAt: data.last_watched_at ?? data.added_to_watchlist_at,
        poster: posterUrl(data.movie.poster),
      };
    }

    const ids = convertToInternalIds(data.show.ids);
    const isAnime = 'anime_type' in data || Boolean(data.show.anime_type);

    return {
      service: Receivers.SIMKL,
      ids,
      title: data.show.title || `Simkl ${String(ids.simkl ?? '')}`,
      type: isAnime
        ? ManifestReceiverTypes.ANIME
        : ManifestReceiverTypes.SERIES,
      status: STATUS_MAP[data.status],
      progress: (() => {
        const raw =
          data.watched_episodes_count ?? parseLastEpisode(data.last_watched);
        return data.total_episodes_count
          ? Math.min(raw, data.total_episodes_count)
          : raw;
      })(),
      totalEpisodes: data.total_episodes_count || undefined,
      updatedAt: data.last_watched_at ?? data.added_to_watchlist_at,
      poster: posterUrl(data.show.poster),
    } satisfies SyncLibraryItem;
  });
}
