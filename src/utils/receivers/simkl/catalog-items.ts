import {
  ManifestCatalogExtraParameters,
  ManifestReceiverTypes,
} from '~/utils/manifest';
import type { ManifestCatalogItem } from '~/utils/manifest';

import type { SimklMCIT } from './types/manifest';

export const manifestCatalogItems = [
  {
    id: 'syncribullet-simkl-movies-plantowatch',
    type: ManifestReceiverTypes.MOVIE,
    name: 'Simkl - Plan to Watch',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-movies-completed',
    type: ManifestReceiverTypes.MOVIE,
    name: 'Simkl - Completed',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-movies-dropped',
    type: ManifestReceiverTypes.MOVIE,
    name: 'Simkl - Dropped',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-shows-watching',
    type: ManifestReceiverTypes.SERIES,
    name: 'Simkl - Watching',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-shows-plantowatch',
    type: ManifestReceiverTypes.SERIES,
    name: 'Simkl - Plan to Watch',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-shows-completed',
    type: ManifestReceiverTypes.SERIES,
    name: 'Simkl - Completed',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-shows-hold',
    type: ManifestReceiverTypes.SERIES,
    name: 'Simkl - On Hold',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-shows-dropped',
    type: ManifestReceiverTypes.SERIES,
    name: 'Simkl - Dropped',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-anime-watching',
    type: ManifestReceiverTypes.ANIME,
    name: 'Simkl - Watching',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-anime-plantowatch',
    type: ManifestReceiverTypes.ANIME,
    name: 'Simkl - Plan to Watch',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-anime-completed',
    type: ManifestReceiverTypes.ANIME,
    name: 'Simkl - Completed',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-anime-hold',
    type: ManifestReceiverTypes.ANIME,
    name: 'Simkl - On Hold',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
  {
    id: 'syncribullet-simkl-anime-dropped',
    type: ManifestReceiverTypes.ANIME,
    name: 'Simkl - Dropped',
    extra: [
      { name: ManifestCatalogExtraParameters.GENRE, isRequired: false },
      { name: ManifestCatalogExtraParameters.SKIP, isRequired: false },
    ],
  },
] as const satisfies Readonly<ManifestCatalogItem<SimklMCIT>[]>;

export const defaultCatalogs: Readonly<
  (typeof manifestCatalogItems)[number]['id'][]
> = [
  'syncribullet-simkl-movies-plantowatch',
  'syncribullet-simkl-movies-completed',
  'syncribullet-simkl-anime-watching',
  'syncribullet-simkl-anime-plantowatch',
  'syncribullet-simkl-anime-completed',
  'syncribullet-simkl-shows-watching',
  'syncribullet-simkl-shows-plantowatch',
  'syncribullet-simkl-shows-completed',
] as const satisfies Readonly<(typeof manifestCatalogItems)[number]['id'][]>;
