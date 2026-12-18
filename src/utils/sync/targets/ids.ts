import {
  getMappingIdsKitsu,
  getMappingIdsToKitsu,
} from '~/utils/mappings/kitsu';
import type { IDs } from '~/utils/receiver/types/id';
import { IDSources } from '~/utils/receiver/types/id';

async function lookupKitsu(
  id: string,
  source: IDSources,
): Promise<number | undefined> {
  try {
    return (await getMappingIdsToKitsu(id, source)).kitsu;
  } catch {
    return undefined;
  }
}

export async function resolveKitsuId(
  ids: Partial<IDs>,
): Promise<number | undefined> {
  if (ids.kitsu) {
    return Number(ids.kitsu);
  }
  if (ids.anilist) {
    const kitsu = await lookupKitsu(String(ids.anilist), IDSources.ANILIST);
    if (kitsu) {
      return kitsu;
    }
  }
  if (ids.mal) {
    const kitsu = await lookupKitsu(String(ids.mal), IDSources.MAL);
    if (kitsu) {
      return kitsu;
    }
  }
  if (ids.imdb) {
    const kitsu = await lookupKitsu(ids.imdb, IDSources.IMDB);
    if (kitsu) {
      return kitsu;
    }
  }
  return undefined;
}

export async function resolveAnilistId(
  ids: Partial<IDs>,
): Promise<number | undefined> {
  if (ids.anilist) {
    return Number(ids.anilist);
  }
  const kitsu = await resolveKitsuId(ids);
  if (!kitsu) {
    return undefined;
  }
  return (await getMappingIdsKitsu(Number(kitsu))).anilist;
}
