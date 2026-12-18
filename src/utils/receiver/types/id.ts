export type ID = string | number;

export enum IDSources {
  ANILIST = 'anilist',
  KITSU = 'kitsu',
  KITSU_NSFW = 'kitsu-nsfw',
  SIMKL = 'simkl',
  IMDB = 'imdb',
  TMDB = 'tmdb',
  TVDB = 'tvdb',
  MAL = 'mal',
  TRAKT = 'trakt',
  AOZORA = 'aozora',
  TVTIME = 'tvtime',
  MDBLIST = 'mdblist',
}

export type IDs = Record<IDSources, ID | undefined> & {
  [IDSources.IMDB]: string | undefined;
  [IDSources.ANILIST]: number | undefined;
  [IDSources.SIMKL]: number | undefined;
  [IDSources.KITSU]: number | undefined;
  [IDSources.KITSU_NSFW]: number | undefined;
  [IDSources.TMDB]: number | undefined;
  [IDSources.TVDB]: number | undefined;
  [IDSources.MAL]: number | undefined;
  [IDSources.TRAKT]: number | undefined;
  [IDSources.AOZORA]: string | undefined;
  [IDSources.TVTIME]: string | undefined;
  [IDSources.MDBLIST]: number | undefined;
};

export const testMaybeAnime = (ids: Partial<IDs>): boolean => {
  if (ids['kitsu-nsfw'] || ids.kitsu || ids.anilist || ids.mal) {
    return true;
  }
  return false;
};

export const compareIDs = (id1: Partial<IDs>, id2: Partial<IDs>): boolean => {
  if (id1.imdb && id2.imdb && id1.imdb === id2.imdb) {
    return true;
  }
  if (id1.anilist && id2.anilist && id1.anilist === id2.anilist) {
    return true;
  }
  if (id1.kitsu && id2.kitsu && id1.kitsu === id2.kitsu) {
    return true;
  }
  if (id1.kitsu && id2['kitsu-nsfw'] && id1.kitsu === id2['kitsu-nsfw']) {
    return true;
  }
  if (id1['kitsu-nsfw'] && id2.kitsu && id1['kitsu-nsfw'] === id2.kitsu) {
    return true;
  }
  if (id1.mal && id2.mal && id1.mal === id2.mal) {
    return true;
  }
  if (id1.tmdb && id2.tmdb && id1.tmdb === id2.tmdb) {
    return true;
  }
  if (id1.tvdb && id2.tvdb && id1.tvdb === id2.tvdb) {
    return true;
  }
  if (id1.simkl && id2.simkl && id1.simkl === id2.simkl) {
    return true;
  }
  if (id1.tvtime && id2.tvtime && id1.tvtime === id2.tvtime) {
    return true;
  }
  if (id1.mdblist && id2.mdblist && id1.mdblist === id2.mdblist) {
    return true;
  }
  return false;
};
