import type { IDs } from './id';

export const createIDCatalogString = (
  ids: Partial<IDs> | undefined,
  nsfw = true,
): string | undefined => {
  if (!ids) {
    return;
  }
  if (ids['kitsu-nsfw'] && nsfw) {
    return `kitsu-nsfw:${ids['kitsu-nsfw']}`;
  }
  if (ids.kitsu) {
    return `kitsu:${ids.kitsu}`;
  }
  if (ids.anilist) {
    return `anilist:${ids.anilist}`;
  }
  if (ids.mal) {
    return `mal:${ids.mal}`;
  }
  if (ids.imdb) {
    if (ids.imdb.startsWith('tt')) {
      return `${ids.imdb}`;
    }
    return `tt${ids.imdb}`;
  }
  if (ids.tmdb) {
    return `tmdb:${ids.tmdb}`;
  }
  if (ids.tvdb) {
    return `tvdb:${ids.tvdb}`;
  }
  if (ids.simkl) {
    return `simkl:${ids.simkl}`;
  }
  if (ids.tvtime) {
    return `tvtime:${ids.tvtime}`;
  }
  if (ids.mdblist) {
    return `mdblist:${ids.mdblist}`;
  }
};

export const createIDsFromCatalogString = (
  id: string,
): {
  ids: Partial<IDs>;
  count:
    | {
        season: number;
        episode: number;
      }
    | undefined;
} => {
  let usableId: Partial<IDs> = {};
  let tempId: string[] = [];
  if (id.startsWith('kitsu-nsfw:')) {
    tempId = id.slice('kitsu-nsfw:'.length).split(':');
    usableId = {
      'kitsu-nsfw': parseInt(tempId[0]),
      kitsu: parseInt(tempId[0]),
    };
  } else if (id.startsWith('kitsu:')) {
    tempId = id.slice('kitsu:'.length).split(':');
    usableId = {
      kitsu: parseInt(tempId[0]),
    };
  } else if (id.startsWith('anilist:')) {
    tempId = id.slice('anilist:'.length).split(':');
    usableId = {
      anilist: parseInt(tempId[0]),
    };
  } else if (id.startsWith('anilist_')) {
    tempId = id.slice('anilist_'.length).split(':');
    usableId = {
      anilist: parseInt(tempId[0]),
    };
  } else if (id.startsWith('mal:')) {
    tempId = id.slice('mal:'.length).split(':');
    usableId = {
      mal: parseInt(tempId[0]),
    };
  } else if (id.startsWith('imdb:')) {
    tempId = id.slice('imdb:'.length).split(':');
    usableId = {
      imdb: tempId[0],
    };
  } else if (id.startsWith('tmdb:')) {
    tempId = id.slice('tmdb:'.length).split(':');
    usableId = {
      tmdb: parseInt(tempId[0]),
    };
  } else if (id.startsWith('tvdb:')) {
    tempId = id.slice('tvdb:'.length).split(':');
    usableId = {
      tvdb: parseInt(tempId[0]),
    };
  } else if (id.startsWith('simkl:')) {
    tempId = id.slice('simkl:'.length).split(':');
    usableId = {
      simkl: parseInt(tempId[0]),
    };
  } else if (id.startsWith('tvtime:')) {
    tempId = id.slice('tvtime:'.length).split(':');
    usableId = {
      tvtime: tempId[0],
    };
  } else if (id.startsWith('mdblist:')) {
    tempId = id.slice('mdblist:'.length).split(':');
    usableId = {
      mdblist: parseInt(tempId[0]),
    };
  } else if (id.startsWith('tt')) {
    tempId = id.split(':');
    usableId = {
      imdb: tempId[0],
    };
  }

  let count:
    | {
        season: number;
        episode: number;
      }
    | undefined = {
    season: 0,
    episode: 0,
  };

  if (!tempId[1]) {
    count = undefined;
  } else if (tempId[2]) {
    count = {
      season: parseInt(tempId[1]),
      episode: parseInt(tempId[2]),
    };
  } else if (tempId[1]) {
    count = {
      season: 1,
      episode: parseInt(tempId[1]),
    };
  }

  return {
    ids: usableId,
    count,
  };
};
