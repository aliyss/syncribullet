import type { JSXOutput } from '@builder.io/qwik';

import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogDataUncalculated } from '~/utils/importer/types/user-settings/import-catalogs';

type DiffItem =
  ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
type Diff2Item = ImportCatalogDataUncalculated<[]>;

export function renderLibraryItemDetails(props: {
  item: DiffItem;
  diff2Item?: Diff2Item;
  hasAnimeCatalogs: boolean;
}): JSXOutput {
  const { item, diff2Item, hasAnimeCatalogs } = props;

  return (
    <>
      <p class="text-base font-bold line-clamp-1 overflow-hidden">
        {item.info.name || item.info.id}
      </p>
      <div class="flex flex-row w-full justify-between">
        <p class="text-sm">Last Modified:</p>
        <p class="text-sm font-mono">
          {
            item.metadata.modified
              .toISOString()
              .split('T')
              .join(' ')
              .split('.')[0]
          }

          <span class="text-info invisible"> (Newer)</span>
        </p>
      </div>
      {item.metadata.last_watched && (
        <div class="flex flex-row w-full justify-between">
          <p class="text-sm">Last Watched:</p>
          <p class="text-sm font-mono">
            {
              item.metadata.last_watched
                .toISOString()
                .split('T')
                .join(' ')
                .split('.')[0]
            }

            <span class="text-info invisible"> (Newer)</span>
          </p>
        </div>
      )}
      {diff2Item?.metadata.last_watched && (
        <div class="flex flex-row w-full justify-between">
          <p class="text-sm">
            Last Watched: <span class="text-tertiary">(in library)</span>
          </p>
          <p class={`text-sm font-mono`}>
            <span
              class={`${item.metadata.last_watched && diff2Item.metadata.last_watched > item.metadata.last_watched ? 'text-info' : ''}`}
            >
              {
                diff2Item.metadata.last_watched
                  .toISOString()
                  .split('T')
                  .join(' ')
                  .split('.')[0]
              }
            </span>
            <span
              class={`${item.metadata.last_watched && diff2Item.metadata.last_watched > item.metadata.last_watched ? 'visible' : 'invisible'} text-info`}
            >
              {' '}
              (Newer)
            </span>
          </p>
        </div>
      )}
      <p class={`text-sm pt-2`}>
        ID:{' '}
        <span class={`${diff2Item ? 'text-tertiary' : 'text-success'}`}>
          {item.info.id}
        </span>
        {!diff2Item && <span class="text-success"> (New)</span>}
      </p>
      <p class="text-sm line-clamp-1 overflow-hidden w-full">
        Other IDs:{' '}
        {Object.values(item.id)
          .filter((x) => x !== item.info.id)
          .join(', ') || 'N/A'}
      </p>
      {item.info.maybeAnime && hasAnimeCatalogs && (
        <p class="text-sm">Type: {item.info.type}</p>
      )}
    </>
  );
}
