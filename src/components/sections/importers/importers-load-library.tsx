import { component$, useSignal, useStore } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import { Button } from '~/components/buttons/button';
import { ChevronDown } from '~/components/icons/chevron';

import { exists } from '~/utils/helpers/array';
import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import type { ImporterClients } from '~/utils/importer/types/importers';
import { ManifestReceiverTypes } from '~/utils/manifest';
import type {
  ReceiverClients,
  ReceiverMCITypes,
} from '~/utils/receiver/types/receivers';

import { ImportersSettingsView } from './importers-settings';
import { renderLibraryItem } from './library-item';
import LibraryToolbar, { defaultLibraryFilters } from './library-toolbar';
import type { LibraryFilters } from './library-toolbar';

export interface ManifestSettingsProps<
  R extends KnownNoSerialize<ReceiverClients>,
  T extends KnownNoSerialize<ImporterClients>,
> {
  currentReceiver: R;
  currentImporter: T;
  importedCatalogs: Awaited<ReturnType<T['loadLibraryDiff']>>;
  receiverCatalogItems: Awaited<
    ReturnType<NonNullable<R['importer']>['loadLibraryDiff']>
  >;
  libraryDiff: Awaited<ReturnType<T['sortLibraryDiff']>>;
  updateView$: PropFunction<(view: ImportersSettingsView) => void>;
}

export default component$(
  <
    R extends KnownNoSerialize<ReceiverClients>,
    T extends KnownNoSerialize<ImporterClients>,
  >({
    libraryDiff,
    currentReceiver,
    currentImporter,
    updateView$,
  }: ManifestSettingsProps<R, T>) => {
    const hideCatalogItems = useSignal<
      (typeof currentReceiver.manifestCatalogItems)[number]['id'][]
    >([]);

    const hasAnimeCatalogs = currentReceiver.manifestCatalogItems.some(
      (x) => x.type === ManifestReceiverTypes.ANIME,
    );

    const userDiff = useStore<
      Record<
        string,
        | {
            item: (typeof libraryDiff)[number]['items'][number]['diffItem'];
            catalogId: (typeof libraryDiff)[number]['id'] | 'no-sync';
          }
        | undefined
      >
    >({});

    const filters = useSignal<LibraryFilters>(defaultLibraryFilters);

    const catalogEntries = currentReceiver.manifestCatalogItems
      .filter(
        (info) => !filters.value.catalog || info.id === filters.value.catalog,
      )
      .map((info) => ({
        info,
        catalog: libraryDiff.find((x) => x.id === info.id),
      }));

    const titleOf = (item: (typeof libraryDiff)[number]['items'][number]) =>
      (item.diffItem.info.name || item.diffItem.info.id).toLowerCase();

    const visibleItems = (items: (typeof libraryDiff)[number]['items']) => {
      const query = filters.value.query.trim().toLowerCase();
      const filtered = items.filter(
        (item) =>
          (!query || titleOf(item).includes(query)) &&
          (!filters.value.onlyNew || !item.diff2Item),
      );

      if (filters.value.sort === 'title-asc') {
        return [...filtered].sort((a, b) =>
          titleOf(a).localeCompare(titleOf(b)),
        );
      }
      if (filters.value.sort === 'title-desc') {
        return [...filtered].sort((a, b) =>
          titleOf(b).localeCompare(titleOf(a)),
        );
      }
      if (filters.value.sort === 'modified') {
        return [...filtered].sort(
          (a, b) =>
            b.diffItem.metadata.modified.getTime() -
            a.diffItem.metadata.modified.getTime(),
        );
      }
      return filtered;
    };

    const totalVisible = catalogEntries.reduce(
      (total, entry) =>
        total + (entry.catalog ? visibleItems(entry.catalog.items).length : 0),
      0,
    );

    return (
      <div class="flex w-full flex-col gap-4">
        <LibraryToolbar
          filters={filters.value}
          catalogs={currentReceiver.manifestCatalogItems.map((x) => ({
            id: x.id,
            name: x.name,
          }))}
          total={totalVisible}
          onChange$={(patch) => {
            filters.value = { ...filters.value, ...patch };
          }}
        />
        <div class="flex max-h-[70vh] w-full flex-col items-start gap-4 overflow-y-auto pr-2 text-on-background">
          {catalogEntries.map(({ info: catalogInfo, catalog }) => {
            const items = visibleItems(catalog?.items ?? []);
            return (
              <div key={catalogInfo.id} class="flex w-full flex-col gap-2">
                <div class="sticky top-0 z-10 flex w-full flex-row items-center justify-start gap-3 rounded-xl bg-surface-container-high/90 px-3 py-2 text-on-surface shadow-sm backdrop-blur">
                  <button
                    onClick$={() => {
                      hideCatalogItems.value = hideCatalogItems.value.includes(
                        catalogInfo.id,
                      )
                        ? hideCatalogItems.value.filter(
                            (x) => x !== catalogInfo.id,
                          )
                        : [...hideCatalogItems.value, catalogInfo.id];
                    }}
                    class="flex flex-row items-center gap-2"
                  >
                    <ChevronDown
                      class={`h-4 w-4 transition-transform duration-200 ${hideCatalogItems.value.includes(catalogInfo.id) ? 'rotate-180' : ''}`}
                    />
                  </button>
                  <h4 class="w-full text-start text-base font-semibold tracking-tight">
                    {catalogInfo.name}
                  </h4>
                  <span class="shrink-0 rounded-full border border-outline/40 px-2 py-0.5 text-[11px] tracking-wide text-on-surface-variant uppercase">
                    {catalogInfo.type}
                  </span>
                  <span class="shrink-0 text-xs text-on-surface-variant">
                    {items.length} items
                  </span>
                </div>
                {!hideCatalogItems.value.includes(catalogInfo.id) && (
                  <div class="grid w-full grid-cols-1 gap-2 lg:grid-cols-2 2xl:grid-cols-3">
                    {items.map((diff) =>
                      renderLibraryItem({
                        diff,
                        hasAnimeCatalogs,
                        userDiff,
                        catalogId: catalogInfo.id,
                        catalogType: catalogInfo.type,
                        catalogs: currentReceiver.manifestCatalogItems,
                        receiverId: currentReceiver.receiverInfo.id,
                        reverseMapping:
                          currentReceiver.receiverTypeReverseMapping,
                      }),
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {totalVisible === 0 && (
            <div class="flex w-full flex-col items-center gap-2 rounded-xl border border-dashed border-outline/50 p-8 text-center">
              <p class="text-sm font-medium text-on-background">
                No items match your filters.
              </p>
              <p class="text-xs text-on-surface-variant">
                Try a different search, catalog, or sort.
              </p>
            </div>
          )}
        </div>
        <div class="flex items-center justify-end gap-3 border-t border-outline/30 pt-4">
          <div>
            <Button
              type="button"
              class="text-on-primary"
              backgroundColour="bg-primary"
              borderColour="border-primary"
              onClick$={async () => {
                const libraryItems: {
                  item: (typeof libraryDiff)[number]['items'][number]['diffItem'];
                  catalogId: [
                    ReceiverMCITypes['receiverType'],
                    ReceiverMCITypes['receiverCatalogType'],
                    ReceiverMCITypes['receiverCatalogStatus'],
                  ];
                  originalCatalogId: (typeof libraryDiff)[number]['id'];
                  hasBeenModified: boolean;
                }[] = [];
                libraryDiff.forEach((catalog) => {
                  libraryItems.push(
                    ...catalog.items
                      .map((item) => {
                        const userDiffItem = userDiff[item.diffItem.info.id];
                        if (!userDiffItem) {
                          return {
                            item: item.diffItem,
                            catalogId:
                              currentReceiver.getManifestCatalogIdParsed(
                                catalog.id,
                              ),
                            originalCatalogId: catalog.id,
                            hasBeenModified: false,
                          };
                        }
                        if (userDiffItem.catalogId === 'no-sync') {
                          return;
                        }
                        return {
                          item: userDiffItem.item,
                          catalogId: currentReceiver.getManifestCatalogIdParsed(
                            userDiffItem.catalogId,
                          ),
                          originalCatalogId: userDiffItem.catalogId,
                          hasBeenModified: true,
                        };
                      })
                      .filter(exists),
                  );
                });

                const userConfig = currentReceiver.getUserConfig();
                if (!userConfig) {
                  throw new Error('User config not found');
                }
                try {
                  await currentReceiver.importer?.startImport(
                    libraryItems,
                    userConfig,
                    currentImporter,
                  );
                  const newUserConfig: typeof userConfig = {
                    ...userConfig,
                    lastImportSync: {
                      stremio: {},
                      simkl: {},
                      ...userConfig.lastImportSync,
                      [currentImporter.importerInfo.id]: {
                        ...userConfig.lastImportSync?.[
                          currentImporter.importerInfo.id
                        ],
                        lastImport: new Date().getTime().toString(),
                      },
                    },
                  };
                  currentReceiver.mergeUserConfig(newUserConfig);
                  alert(
                    'Import completed successfully! Please check the console for details on potential errors.',
                  );
                } catch (error) {
                  console.error('Error starting import:', error);
                  alert(
                    'An error occurred while starting the import. Please check the console for details.',
                  );
                }
                updateView$(ImportersSettingsView.SETTINGS);
              }}
            >
              Start Import
            </Button>
            <p class="text-xs text-on-surface-variant">
              Items using a catalog above will be imported into the connected
              service.
            </p>
          </div>
        </div>
      </div>
    );
  },
);
