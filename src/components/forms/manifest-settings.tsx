import { $, component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import { useForm } from '@modular-forms/qwik';
import type { SubmitHandler } from '@modular-forms/qwik';

import type { KnownNoSerialize } from '~/utils/helpers/qwik-types';
import type {
  ReceiverClients,
  ReceiverMCITypes,
} from '~/utils/receiver/types/receivers';
import type { UserSettingsForm } from '~/utils/receiver/types/user-settings/form';

import { Button } from '../buttons/button';
import ImportSyncSettings from '../sections/receivers/receivers-settings/import-sync-settings';
import Tab from '../tabs/tab';
import Subtitle from '../titles/subtitle';

export interface ManifestSettingsProps {
  currentReceiver: KnownNoSerialize<ReceiverClients>;
  updateReceiver$: PropFunction<() => void>;
}

type ManifestSettingsTab =
  | 'Catalogs'
  | 'Live Sync'
  | 'Catalog Import'
  | 'Credentials';

export default component$<ManifestSettingsProps>(
  ({ currentReceiver, updateReceiver$ }) => {
    type FormSettings = UserSettingsForm<ReceiverMCITypes>;

    const userConfig = useSignal(currentReceiver.getUserConfig());

    const currentCatalogs = useSignal(
      currentReceiver.getManifestCatalogItems(
        userConfig.value?.catalogs?.map((catalog) => catalog.id),
      ),
    );

    const currentLiveSyncTypes = useSignal(
      currentReceiver.getLiveSyncTypes(userConfig.value?.liveSync),
    );

    const formDefault = useSignal<FormSettings>({
      catalogs: currentReceiver.manifestCatalogItems.map((catalog) => ({
        id: catalog.id,
        name: catalog.name,
        value: currentCatalogs.value.includes(catalog),
      })),
      liveSync: currentReceiver.liveSyncTypes.map((liveSync) => ({
        id: liveSync,
        value: currentLiveSyncTypes.value.includes(liveSync),
      })),
    });

    const [, { Form, Field, FieldArray }] = useForm<FormSettings>({
      loader: formDefault,
      fieldArrays: ['catalogs', 'liveSync'],
    });

    const handleSubmit = $<SubmitHandler<FormSettings>>((values) => {
      const catalogValues =
        JSON.stringify(
          values.catalogs
            .filter((catalog) => catalog.value)
            .map((catalog) => catalog.id)
            .sort((a, b) => a.localeCompare(b)),
        ) !==
        JSON.stringify(
          [...currentReceiver.defaultCatalogs].sort((a, b) =>
            a.localeCompare(b),
          ),
        )
          ? currentReceiver.getManifestCatalogItems(
              values.catalogs
                .filter((catalog) => catalog.value)
                .map((catalog) => catalog.id),
            )
          : undefined;

      const liveSyncValues =
        JSON.stringify(
          values.liveSync
            .filter((catalog) => catalog.value)
            .map((catalog) => catalog.id)
            .sort((a, b) => a.localeCompare(b)),
        ) !==
        JSON.stringify(
          [...currentReceiver.liveSyncTypes].sort((a, b) => a.localeCompare(b)),
        )
          ? currentReceiver.getLiveSyncTypes(
              values.liveSync
                .filter((liveSync) => liveSync.value)
                .map((liveSync) => liveSync.id),
            )
          : undefined;

      currentReceiver.mergeUserConfig({
        catalogs: catalogValues,
        liveSync: liveSyncValues,
      });
      updateReceiver$();
    });

    const tabs: ManifestSettingsTab[] = ['Catalogs', 'Credentials'];
    if (currentReceiver.receiverInfo.importSync) {
      tabs.splice(1, 0, 'Catalog Import');
    }
    if (currentReceiver.receiverInfo.liveSync) {
      tabs.splice(1, 0, 'Live Sync');
    }
    const activeTab = useSignal<ManifestSettingsTab>(tabs[0]);

    return (
      <Form onSubmit$={handleSubmit} shouldActive={false} class="w-full">
        <div class="flex w-full flex-col gap-4">
          <Subtitle>Settings</Subtitle>
          <Tab
            activeTab={activeTab.value.toString()}
            tabs={tabs}
            onTabChange$={(tab) => {
              activeTab.value = tab as ManifestSettingsTab;
            }}
            overflow={activeTab.value !== 'Catalog Import'}
          >
            <div class={activeTab.value !== 'Catalogs' ? 'hidden' : ''}>
              <FieldArray name="catalogs">
                {(fieldArray) => (
                  <div
                    id={fieldArray.name}
                    class="grid w-full grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-3"
                  >
                    {fieldArray.items.map((item, index) => (
                      <Field
                        key={item}
                        name={`catalogs.${index}.value`}
                        type="boolean"
                      >
                        {(field, props) => (
                          <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-outline/30 bg-surface-container/20 p-3 transition-colors hover:border-primary/40 hover:bg-surface-container/40">
                            <input
                              type="checkbox"
                              class="h-4 w-4 shrink-0"
                              checked={field.value}
                              {...props}
                            />
                            <span class="flex flex-col gap-0.5 text-start">
                              <span class="text-sm font-medium text-on-surface">
                                {
                                  currentReceiver.manifestCatalogItems[index]
                                    .name
                                }
                              </span>
                              <span class="text-[11px] tracking-wide text-on-surface-variant uppercase">
                                {
                                  currentReceiver.manifestCatalogItems[index]
                                    .type
                                }
                              </span>
                            </span>
                          </label>
                        )}
                      </Field>
                    ))}
                  </div>
                )}
              </FieldArray>
            </div>

            <div class={activeTab.value !== 'Live Sync' ? 'hidden' : ''}>
              <FieldArray name="liveSync">
                {(fieldArray) => (
                  <div
                    id={fieldArray.name}
                    class="grid w-full grid-cols-1 gap-2 md:grid-cols-2 2xl:grid-cols-3"
                  >
                    {fieldArray.items.map((item, index) => (
                      <Field
                        key={item}
                        name={`liveSync.${index}.value`}
                        type="boolean"
                      >
                        {(field, props) => (
                          <label class="flex cursor-pointer items-center gap-3 rounded-xl border border-outline/30 bg-surface-container/20 p-3 transition-colors hover:border-primary/40 hover:bg-surface-container/40">
                            <input
                              type="checkbox"
                              class="h-4 w-4 shrink-0"
                              checked={field.value}
                              {...props}
                            />
                            <span class="text-sm font-medium text-on-surface">
                              {currentReceiver.liveSyncTypes[index]}
                            </span>
                          </label>
                        )}
                      </Field>
                    ))}
                  </div>
                )}
              </FieldArray>
            </div>

            {currentReceiver.receiverInfo.importSync &&
            activeTab.value === 'Catalog Import' ? (
              <div>
                <ImportSyncSettings currentReceiver={currentReceiver} />
              </div>
            ) : null}

            <div class={activeTab.value !== 'Credentials' ? 'hidden' : ''}>
              <div class="flex flex-col gap-3 rounded-xl border border-error/30 bg-error/5 p-4">
                <p class="text-start text-sm text-error">
                  This will clear all credentials and remove all the settings
                  associated with {currentReceiver.receiverInfo.text}. Resetting
                  to the default settings.
                </p>
                <div class="flex">
                  <Button
                    type="button"
                    borderColour="border-error"
                    class="text-on-error"
                    backgroundColour="bg-error"
                    onClick$={async () => {
                      currentReceiver.removeUserConfig();
                      updateReceiver$();
                    }}
                  >
                    Remove Credentials
                  </Button>
                </div>
              </div>
            </div>
          </Tab>

          {activeTab.value !== 'Catalog Import' && (
            <div class="flex flex-row gap-2 pt-1">
              <Button
                type="submit"
                backgroundColour="bg-primary"
                borderColour="border-primary"
                class="text-on-primary"
              >
                Save Settings
              </Button>
            </div>
          )}
        </div>
      </Form>
    );
  },
);
