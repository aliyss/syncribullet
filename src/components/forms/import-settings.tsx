import { $, component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import { useForm } from '@modular-forms/qwik';
import type { SubmitHandler } from '@modular-forms/qwik';

import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import {
  type ImporterClients,
  type ImporterMCITypes,
  Importers,
} from '~/utils/importer/types/importers';
import {
  type ReceiverClients,
  type ReceiverMCITypes,
  Receivers,
} from '~/utils/receiver/types/receivers';
import type { UserSettingsImportForm } from '~/utils/receiver/types/user-settings/form';

import { Button } from '../buttons/button';
import { ChevronDown } from '../icons/chevron';
import { ImportersSettingsView } from '../sections/importers/importers-settings';
import ImportSettingsIntro from './import-settings-intro';

const FILTER_GROUPS = [
  [
    {
      name: 'moviesStateFlaggedWatched',
      label: 'Movies: Was marked as "FlaggedWatched"',
      optional: false,
    },
    {
      name: 'moviesStateFlaggedUnwatched',
      label: 'Movies: Was marked as "FlaggedUnwatched"',
      optional: false,
    },
  ],
  [
    {
      name: 'seriesStateFlaggedWatched',
      label: 'Series: Was marked as "FlaggedWatched"',
      optional: false,
    },
    {
      name: 'seriesStateFlaggedUnwatched',
      label: 'Series: Was marked as "FlaggedUnwatched"',
      optional: false,
    },
    {
      name: 'seriesStateHasWatchCount',
      label: 'Series: Was marked as "HasWatchCount"',
      optional: true,
    },
    {
      name: 'seriesPreferStateFlaggedWatchedOverWatchCount',
      label: 'Series: Prefer "FlaggedWatched" over "HasWatchCount"',
      optional: true,
    },
    {
      name: 'seriesUseCinemetaComparison',
      label: 'Series: Determine which episodes were marked as watched',
      optional: true,
    },
    {
      name: 'seriesBackfillEpisodes',
      label: 'Series: Mark all episodes before the current as watched',
      optional: false,
    },
  ],
] as const;

export interface ManifestSettingsProps {
  currentReceiver: KnownNoSerialize<ReceiverClients>;
  currentImporter: KnownNoSerialize<ImporterClients>;
  updateView$: PropFunction<(view: ImportersSettingsView) => void>;
}

export default component$<ManifestSettingsProps>(
  ({ currentReceiver, currentImporter, updateView$ }) => {
    type FormSettings = Pick<
      UserSettingsImportForm<ReceiverMCITypes, ImporterMCITypes>,
      'catalogs'
    >;

    const userConfig = useSignal(currentReceiver.getUserConfig());

    const currentCatalogs = useSignal(
      currentReceiver.getImportCatalogItems(
        currentImporter.importerInfo.id,
        userConfig.value?.importCatalog?.[currentImporter.importerInfo.id] ??
          undefined,
      ),
    );

    const formDefault = useSignal<FormSettings>({
      catalogs: currentReceiver.manifestCatalogItems.map((catalog) => {
        const currentCatalog = currentCatalogs.value.find(
          (x) => x.id === catalog.id,
        );
        const currentCatalogDefaultFilters =
          currentReceiver.getImportCatalogItems(
            currentImporter.importerInfo.id,
          );
        return {
          id: catalog.id,
          name: catalog.name,
          value: currentCatalog ? currentCatalog.value : false,
          filters: {
            moviesStateFlaggedWatched: false,
            moviesStateFlaggedUnwatched: false,
            moviesStateFlaggedDropped: false,
            seriesStateFlaggedWatched: false,
            seriesStateFlaggedUnwatched: false,
            seriesStateFlaggedDropped: false,
            seriesStateFlaggedOnHold: false,
            seriesStateHasWatchCount: null,
            seriesPreferStateFlaggedWatchedOverWatchCount: null,
            seriesUseCinemetaComparison: null,
            seriesBackfillEpisodes: null,
            supportsTypes: [],
            ...currentCatalogDefaultFilters.find((x) => x.id === catalog.id)
              ?.filters,
            ...currentCatalog?.filters,
          },
        };
      }),
    });

    const [, { Form, Field, FieldArray }] = useForm<FormSettings>({
      loader: formDefault,
      fieldArrays: ['catalogs'],
    });

    const handleSubmit = $<SubmitHandler<FormSettings>>((values) => {
      currentReceiver.mergeUserConfig({
        importCatalog: {
          ...currentReceiver.userSettings?.importCatalog,
          [Importers.STREMIO]:
            currentReceiver.userSettings?.importCatalog?.['stremio'] || [],
          [Importers.SIMKL]:
            currentReceiver.userSettings?.importCatalog?.['simkl'] || [],
          [currentImporter.importerInfo.id]: values.catalogs,
        },
      });
      updateView$(ImportersSettingsView.LOAD_LIBRARY);
    });

    const toggledFilters = useSignal<string[]>([]);

    return (
      <Form onSubmit$={handleSubmit} shouldActive={false} class="w-full">
        <div class="flex flex-col gap-4 w-full">
          <div class="flex flex-col gap-3">
            <ImportSettingsIntro
              importerText={currentImporter.importerInfo.text}
              receiverText={currentReceiver.receiverInfo.text}
              isSimkl={currentReceiver.receiverInfo.id === Receivers.SIMKL}
            />
          </div>
          <FieldArray name="catalogs">
            {(fieldArray) => (
              <div
                id={fieldArray.name}
                class="grid w-full grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3"
              >
                {fieldArray.items.map((item, index) => (
                  <div
                    key={item}
                    class="rounded-xl border border-outline/30 bg-surface-container/20 p-4 transition-colors hover:border-primary/40"
                  >
                    <div class="flex flex-row w-full gap-2 justify-between items-start">
                      <Field name={`catalogs.${index}.value`} type="boolean">
                        {(field, props) => (
                          <div class="flex flex-row gap-2">
                            <div>
                              <input
                                type="checkbox"
                                placeholder="List"
                                class="h-4 w-4 shrink-0"
                                checked={field.value}
                                {...props}
                              />
                            </div>
                            <div class="text-start">
                              <p class="text-sm pt-0.5">
                                {
                                  currentReceiver.manifestCatalogItems[index]
                                    .name
                                }
                              </p>
                              <p class="text-xs">
                                {
                                  currentReceiver.manifestCatalogItems[index]
                                    .type
                                }
                              </p>
                            </div>
                          </div>
                        )}
                      </Field>
                      <button
                        type="button"
                        class="p-2"
                        onClick$={() => {
                          if (
                            toggledFilters.value.includes('catalogs.' + index)
                          ) {
                            toggledFilters.value = toggledFilters.value.filter(
                              (x) => x !== 'catalogs.' + index,
                            );
                          } else {
                            toggledFilters.value = [
                              ...toggledFilters.value,
                              'catalogs.' + index,
                            ];
                          }
                        }}
                      >
                        <ChevronDown
                          class={`${
                            toggledFilters.value.includes('catalogs.' + index)
                              ? 'rotate-180'
                              : ''
                          } transition-all duration-200`}
                        />
                      </button>
                    </div>
                    {toggledFilters.value.includes('catalogs.' + index) && (
                      <div class="mt-3 grid grid-cols-1 gap-x-4 gap-y-2 rounded-xl border border-outline/20 bg-surface-container/20 p-4 text-sm md:grid-cols-2">
                        {FILTER_GROUPS.map((group, groupIndex) => (
                          <div class="flex flex-col gap-2" key={groupIndex}>
                            {group.map((filter) => (
                              <Field
                                key={filter.name}
                                name={`catalogs.${index}.filters.${filter.name}`}
                                type="boolean"
                              >
                                {(field, props) => {
                                  if (
                                    field.value === null ||
                                    (filter.optional &&
                                      field.value === undefined)
                                  ) {
                                    return <></>;
                                  }
                                  return (
                                    <div class="flex flex-row gap-2 items-center">
                                      <input
                                        type="checkbox"
                                        placeholder="List"
                                        class="h-4 w-4 shrink-0"
                                        checked={field.value}
                                        {...props}
                                      />
                                      <div class="flex flex-row gap-2">
                                        {filter.label}
                                      </div>
                                    </div>
                                  );
                                }}
                              </Field>
                            ))}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </FieldArray>
          <div class="flex flex-row gap-2">
            <Button
              type="submit"
              class={`inline-flex items-center py-1.5 px-4 text-sm font-medium text-center rounded-xl border border-outline text-on-primary`}
              backgroundColour="bg-primary"
              borderColour="border-primary"
            >
              Load Library Items
            </Button>
          </div>
        </div>
      </Form>
    );
  },
);
