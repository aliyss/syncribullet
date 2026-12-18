import { component$ } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

export type LibrarySort = 'library' | 'title-asc' | 'title-desc' | 'modified';

export interface LibraryFilters {
  query: string;
  catalog: string;
  sort: LibrarySort;
  onlyNew: boolean;
}

export const defaultLibraryFilters: LibraryFilters = {
  query: '',
  catalog: '',
  sort: 'library',
  onlyNew: false,
};

export interface LibraryToolbarProps {
  filters: LibraryFilters;
  catalogs: { id: string; name: string }[];
  total: number;
  onChange$: PropFunction<(patch: Partial<LibraryFilters>) => void>;
}

const SORT_OPTIONS: { value: LibrarySort; label: string }[] = [
  { value: 'library', label: 'Library order' },
  { value: 'title-asc', label: 'Title A–Z' },
  { value: 'title-desc', label: 'Title Z–A' },
  { value: 'modified', label: 'Recently modified' },
];

export default component$<LibraryToolbarProps>(
  ({ filters, catalogs, total, onChange$ }) => {
    return (
      <div class="flex flex-col gap-3 rounded-2xl border border-outline/40 bg-surface-container-low/60 p-3">
        <div class="flex flex-col gap-2 md:flex-row md:items-center">
          <div class="relative flex-1">
            <span class="pointer-events-none absolute inset-y-0 left-3 grid place-items-center text-sm text-on-surface-variant">
              ⌕
            </span>
            <input
              type="search"
              placeholder="Search titles…"
              value={filters.query}
              aria-label="Search library items"
              class="h-10 w-full pl-9"
              onInput$={(e) =>
                onChange$({ query: (e.target as HTMLInputElement).value })
              }
            />
          </div>
          <select
            value={filters.catalog}
            aria-label="Filter by catalog"
            class="h-10 md:w-56"
            onChange$={(e) =>
              onChange$({ catalog: (e.target as HTMLSelectElement).value })
            }
          >
            <option value="">All catalogs</option>
            {catalogs.map((catalog) => (
              <option value={catalog.id} key={catalog.id}>
                {catalog.name}
              </option>
            ))}
          </select>
          <select
            value={filters.sort}
            aria-label="Sort library items"
            class="h-10 md:w-48"
            onChange$={(e) =>
              onChange$({
                sort: (e.target as HTMLSelectElement).value as LibrarySort,
              })
            }
          >
            {SORT_OPTIONS.map((option) => (
              <option value={option.value} key={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div class="flex items-center justify-between gap-3">
          <label class="flex cursor-pointer items-center gap-2 text-xs text-on-surface-variant">
            <input
              type="checkbox"
              class="h-4 w-4 shrink-0"
              checked={filters.onlyNew}
              onChange$={(e) =>
                onChange$({
                  onlyNew: (e.target as HTMLInputElement).checked,
                })
              }
            />
            Only new items
          </label>
          <span class="text-xs text-on-surface-variant">
            {total} {total === 1 ? 'item' : 'items'} shown
          </span>
        </div>
      </div>
    );
  },
);
