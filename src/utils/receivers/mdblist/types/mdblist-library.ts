export interface MDBListWatchlistItem {
  id: number;
  adult: number;
  title: string;
  imdb_id: string;
  tvdb_id: number | null;
  tmdb_id?: number;
  mdblist_id?: string;
  language: string;
  mediatype: 'movie' | 'show';
  release_year: number;
  watchlist_at?: string;
  spoken_language: string;
  country: string;
  rank: number;
  // Fields from append_to_response
  poster?: string;
  description?: string;
  genres?: string[];
  ratings?: Array<{
    source: string;
    value: number;
    score: number;
    votes: number;
  }>;
}

export interface MDBListWatchedItem {
  last_watched_at: string;
  movie?: {
    title: string;
    year: number;
    ids: {
      imdb?: string;
      tmdb?: number;
      trakt?: number;
      mdblist?: string;
      tvdb?: number;
    };
  };
  show?: {
    title: string;
    year: number;
    ids: {
      imdb?: string;
      tmdb?: number;
      trakt?: number;
      mdblist?: string;
      tvdb?: number;
    };
  };
}

export interface MDBListDroppedItem {
  dropped_at: string;
  show: {
    title: string;
    year: number;
    ids: {
      imdb?: string;
      tmdb?: number;
      trakt?: number;
      mdblist?: string;
      tvdb?: number;
    };
  };
}

export interface MDBListUpNextItem {
  show: {
    ids: {
      mdblist?: string;
      tmdb?: number;
      imdb?: string;
      tvdb?: number;
      trakt?: number;
    };
    title: string;
    year: number;
    poster?: string;
  };
  next_episode: {
    ids: {
      tmdb?: number;
    };
    season: number;
    episode: number;
    title: string;
    air_date: string;
    runtime: number;
    still?: string;
  };
  progress: {
    watched_episode_count: number;
    total_episode_count: number;
  };
  last_watched_at: string;
}

export interface MDBListLibrary {
  movies: MDBListWatchlistItem[];
  shows: MDBListWatchlistItem[];
}

export interface MDBListWatchedLibrary {
  movies: MDBListWatchedItem[];
  shows: MDBListWatchedItem[];
}

export interface MDBListDroppedLibrary {
  shows: MDBListDroppedItem[];
}
