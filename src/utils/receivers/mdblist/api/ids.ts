import { ManifestReceiverTypes } from '~/utils/manifest';
import { getMappingIdsHaglund } from '~/utils/mappings/haglund';
import { getMappingIdsKitsu } from '~/utils/mappings/kitsu';
import type { IDs } from '~/utils/receiver/types/id';
import { IDSources } from '~/utils/receiver/types/id';

export function hasMDBListIds(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
): boolean {
  if (
    ids.imdb ||
    ids.tmdb !== undefined ||
    ids.tvdb !== undefined ||
    ids.trakt !== undefined ||
    ids.mdblist !== undefined
  ) {
    return true;
  }
  return type === ManifestReceiverTypes.MOVIE && ids.kitsu !== undefined;
}

export function canResolveMDBListIds(ids: Partial<IDs>): boolean {
  return Boolean(ids.anilist || ids.mal || ids.kitsu);
}

export async function resolveMDBListIds(
  ids: Partial<IDs>,
  type: ManifestReceiverTypes,
): Promise<Partial<IDs>> {
  if (hasMDBListIds(ids, type)) {
    return ids;
  }
  const candidates: { id: string; source: IDSources }[] = [];
  if (ids.anilist) {
    candidates.push({ id: String(ids.anilist), source: IDSources.ANILIST });
  }
  if (ids.mal) {
    candidates.push({ id: String(ids.mal), source: IDSources.MAL });
  }
  if (ids.kitsu) {
    candidates.push({ id: String(ids.kitsu), source: IDSources.KITSU });
  }
  let kitsuId = ids.kitsu;
  for (const candidate of candidates) {
    try {
      const mapped = await getMappingIdsHaglund(candidate.id, candidate.source);
      if (mapped.kitsu) {
        kitsuId = mapped.kitsu;
      }
      const merged = { ...mapped, ...ids };
      if (hasMDBListIds(merged, type)) {
        return merged;
      }
    } catch {
      // Try the next ID source.
    }
  }
  if (kitsuId) {
    try {
      const mapped = await getMappingIdsKitsu(Number(kitsuId));
      const merged = { ...mapped, ...ids };
      if (hasMDBListIds(merged, type)) {
        return merged;
      }
    } catch {
      // No Kitsu mapping found.
    }
  }
  return ids;
}
