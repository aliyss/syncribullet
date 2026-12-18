import type { JSXOutput } from '@builder.io/qwik';

import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogDataUncalculated } from '~/utils/importer/types/user-settings/import-catalogs';

type DiffItem =
  ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
type Diff2Item = ImportCatalogDataUncalculated<[]>;
type UserDiff = Record<
  string,
  { item: DiffItem; catalogId: string } | undefined
>;
type CatalogOption = { id: string; name: string; type: string };

export function renderCatalogSelects(props: {
  item: DiffItem;
  diff2Item?: Diff2Item;
  userDiff: UserDiff;
  catalogId: string;
  catalogType: string;
  catalogs: readonly CatalogOption[];
  receiverId: string;
  reverseMapping: Record<string, string | undefined>;
}): JSXOutput {
  const {
    item,
    diff2Item,
    userDiff,
    catalogId,
    catalogType,
    catalogs,
    receiverId,
    reverseMapping,
  } = props;

  void diff2Item;

  return (
    <div class="flex flex-col w-full gap-1 pt-2">
      {item.info.currentLibrary && (
        <div class="flex flex-row w-full gap-1">
          <p class="text-sm font-mono w-[80px]">Current:</p>
          <select
            value={
              catalogs.find(
                (x) =>
                  x.id ===
                  `${'syncribullet'}-${receiverId}-${reverseMapping[catalogType]}-${item.info.currentLibrary}`,
              )?.id
            }
            class="bg-secondary/10 truncate w-full"
            disabled={true}
          >
            {catalogs
              .filter(
                (x) =>
                  x.id ===
                  `${'syncribullet'}-${receiverId}-${reverseMapping[catalogType]}-${item.info.currentLibrary}`,
              )
              .map((catalog) => {
                const catalogName = catalog.name + ' (' + catalog.type + ')';
                return (
                  <option value={catalog.id} key={catalog.id}>
                    {catalogName}
                  </option>
                );
              })}
          </select>
        </div>
      )}
      <div class="flex flex-row w-full gap-1">
        <p class="text-sm font-mono w-[80px]">Updated:</p>
        <select
          value={userDiff[item.info.id]?.catalogId || catalogId}
          class={`truncate w-full ${userDiff[item.info.id] && userDiff[item.info.id]?.catalogId !== catalogId ? 'bg-warning' : 'bg-secondary/20'}`}
          onChange$={(e) => {
            if (!e.target || !('value' in e.target)) {
              return;
            }
            const selectedCatalogId = e.target.value as string;

            userDiff[item.info.id] = {
              ...(userDiff[item.info.id] || {
                item,
              }),
              catalogId: selectedCatalogId,
            };
          }}
        >
          {catalogs
            .filter((x) => x.type === catalogType || x.type === item.info.type)
            .map((catalog) => {
              const catalogName = catalog.name + ' (' + catalog.type + ')';
              return (
                <option value={catalog.id} key={catalog.id}>
                  {catalogName}
                </option>
              );
            })}
          <option value={'no-sync'} key={'no-sync'}>
            Don't Sync
          </option>
        </select>
      </div>
    </div>
  );
}
