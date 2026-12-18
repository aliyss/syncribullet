import type { FuzzyDate } from './date';
import type { MediaType } from './media-enums';
import type { CharacterName, Name } from './name';

export interface CoverImage {
  extraLarge: string;
  large: string;
  medium: string;
  color: string;
}

export interface MediaTag {
  id: number; // The id of the tag
  name: string; // The name of the tag
  description?: string; // A general description of the tag
  category?: string; // The categories of tags this tag belongs to
  rank?: number; // The relevance ranking of the tag out of the 100 for this media
  isGeneralSpoiler?: boolean; // If the tag could be a spoiler for any media
  isMediaSpoiler?: boolean; // If the tag is a spoiler for this media
  isAdult?: boolean; // If the tag is only for adult 18+ media
  userId?: number; // The user who submitted the tag
}

export type MediaStudioEdge = {
  isMain: boolean;
  node: {
    id: number;
    name: string;
  };
};

export type MediaTitle = {
  english: null | string;
  native: string;
  romaji: string;
  userPreferred?: string;
};

export type MediaRanking = {
  rank: number;
  type: string;
  context: string;
  year: number;
  season: string;
};

export type MediaListEntry = {
  progress: number;
  status: string;
  score: number;
  id: number;
  startedAt: FuzzyDate;
  completedAt: FuzzyDate;
  userId: number;
  mediaId: number;
  updatedAt: string;
  createdAt: string;
};

export type MediaStaff = {
  id: number;
  name: Name;
  languageV2: string;
  image: Pick<CoverImage, 'large' | 'medium'>;
  description: string;
  primaryOccupations: string[];
  gender: string;
  dateOfBirth: FuzzyDate;
  dateOfDeath: FuzzyDate;
};

export type MediaStats = {
  scoreDistribution: {
    score: number;
    amount: number;
  }[];
  statusDistribution: {
    status: string;
    amount: number;
  }[];
};

export type MediaReview = {
  id: number;
  score: number;
  summary: string;
  body: string;
};

export type MediaTrend = {
  mediaId: number;
  date: string;
  trending: number;
  averageScore: number;
  popularity: number;
  media: {
    id: number;
    coverImage: CoverImage;
    idMal: number;
    title: MediaTitle;
  };
};

export type MediaExternalLink = {
  url: string;
  site: string;
  type: string;
  language: string;
};

export type MediaNextAiringEpisode = {
  airingAt: number;
  timeUntilAiring: number;
  episode: number;
};

export type MediaRecommendation = {
  id: number;
  mediaRecommendation: {
    type: string;
    id: number;
    idMal: number;
    title: MediaTitle;
    status: string;
    episodes: number;
    coverImage: CoverImage;
    bannerImage: string;
    format: string;
    chapters: number;
    meanScore: number;
    nextAiringEpisode: MediaNextAiringEpisode;
  };
};

export type MediaRelation = {
  id: number;
  relationType: string;
  node: {
    id: number;
    idMal: number;
    status: string;
    coverImage: CoverImage;
    bannerImage: string;
    title: MediaTitle;
    episodes: number;
    chapters: number;
    type: MediaType;
    averageScore: number;
    format: string;
    nextAiringEpisode: MediaNextAiringEpisode;
    meanScore: number;
  };
};

export type MediaStudio = {
  isMain: boolean;
  node: {
    id: number;
    name: string;
  };
};

export type MediaCharacter = {
  role: string;
  node: {
    id: number;
    name: CharacterName;
    image: Pick<CoverImage, 'large' | 'medium'>;
  };
  voiceActors: {
    id: number;
    languageV2: string;
    name: Name;
    image: Pick<CoverImage, 'large' | 'medium'>;
  }[];
};
