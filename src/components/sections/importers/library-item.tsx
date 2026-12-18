import type { JSXOutput } from '@builder.io/qwik';

import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogDataUncalculated } from '~/utils/importer/types/user-settings/import-catalogs';

import { renderCatalogSelects } from './library-item-catalogs';
import { renderLibraryItemDetails } from './library-item-details';
import { renderSeriesFields } from './library-item-series';

type DiffEntry =
  ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
type UserDiff = Record<
  string,
  { item: DiffEntry; catalogId: string } | undefined
>;

export interface LibraryItemProps {
  diff: {
    diffItem: DiffEntry;
    diff2Item?: ImportCatalogDataUncalculated<[]>;
  };
  hasAnimeCatalogs: boolean;
  userDiff: UserDiff;
  catalogId: string;
  catalogType: string;
  catalogs: readonly { id: string; name: string; type: string }[];
  receiverId: string;
  reverseMapping: Record<string, string | undefined>;
}

export function renderLibraryItem(props: LibraryItemProps): JSXOutput {
  const {
    diff,
    hasAnimeCatalogs,
    userDiff,
    catalogId,
    catalogType,
    catalogs,
    receiverId,
    reverseMapping,
  } = props;
  const item = diff.diffItem;
  const diff2Item = diff.diff2Item;

  return (
    <div
      key={item.info.id}
      class="flex w-full flex-row gap-3 rounded-xl border border-outline/20 bg-surface-container/30 p-3 transition-colors hover:border-outline/50"
    >
      <div class="pt-1">
        {item.info.posterUrl ? (
          <img
            width={50}
            height={75}
            src={item.info.posterUrl}
            class="h-[75px] w-[50px] min-h-[75px] min-w-[50px] rounded-lg bg-secondary/20"
            alt=""
          />
        ) : (
          <div class="h-[75px] w-[50px] min-h-[75px] min-w-[50px] rounded-lg bg-secondary/20" />
        )}
      </div>
      <div class="flex h-full w-full flex-col items-start justify-between gap-1.5 text-start">
        {renderLibraryItemDetails({
          item,
          diff2Item,
          hasAnimeCatalogs,
        })}
        {renderSeriesFields({
          item,
          diff2Item,
          userDiff,
          catalogId,
        })}
        {renderCatalogSelects({
          item,
          userDiff,
          catalogId,
          catalogType,
          catalogs,
          receiverId,
          reverseMapping,
        })}
      </div>
    </div>
  );
}
