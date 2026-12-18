import { $, component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import { insert, useForm } from '@modular-forms/qwik';
import type { SubmitHandler } from '@modular-forms/qwik';

import type {
  GeneralFormSettings,
  GeneralSettings,
} from '~/utils/settings/general';

import { Button } from '../buttons/button';
import Tab from '../tabs/tab';
import Subtitle from '../titles/subtitle';

export interface SyncriBulletSettingsProps {
  currentSettings: GeneralSettings;
  updateSettings$: PropFunction<(settings: GeneralSettings) => void>;
}

type SyncriBulletSettingsTab = 'External Playback';

export default component$<SyncriBulletSettingsProps>(
  ({ currentSettings, updateSettings$ }) => {
    type FormSettings = GeneralFormSettings;

    const formDefault = useSignal<FormSettings>({
      externalStreamAddons: currentSettings.externalStreamAddons || [],
    });

    const [formStore, { Form, Field, FieldArray }] = useForm<FormSettings>({
      loader: formDefault,
      fieldArrays: ['externalStreamAddons'],
    });

    const handleSubmit = $<SubmitHandler<FormSettings>>((values) => {
      const newValues: GeneralSettings = {};
      values.externalStreamAddons = values.externalStreamAddons
        ?.filter(
          (v, i, a) =>
            a.findIndex((t) => t.url === v.url) === i && v.url.trim(),
        )
        .map((v) => ({ url: v.url.trim() }));
      if (values.externalStreamAddons && values.externalStreamAddons.length) {
        newValues.externalStreamAddons = values.externalStreamAddons;
      }
      updateSettings$(newValues);
    });

    const activeTab = useSignal<SyncriBulletSettingsTab>('External Playback');

    return (
      <Form onSubmit$={handleSubmit} shouldActive={false} class="w-full">
        <div class="flex w-full flex-col gap-4">
          <Subtitle>Settings</Subtitle>
          <Tab
            activeTab={activeTab.value.toString()}
            tabs={['External Playback']}
            overflow={false}
            onTabChange$={(tab) => {
              activeTab.value = tab as SyncriBulletSettingsTab;
            }}
          >
            <div
              class={activeTab.value !== 'External Playback' ? 'hidden' : ''}
            >
              <div class="flex flex-col gap-4">
                <p class="rounded-xl border border-warning/30 bg-warning/5 p-4 text-start text-sm text-on-surface-variant">
                  Use this responsibly. Add the{' '}
                  <strong class="text-on-surface">manifest URL</strong> of the
                  addon providing the external playback streams, then remove it
                  if possible from Stremio to minimize the load on the addon
                  server.
                </p>
                <div class="flex w-full items-start justify-start">
                  <Button
                    type="button"
                    borderColour="border-outline/60"
                    backgroundColour="bg-surface-container-high"
                    class="text-on-surface"
                    onClick$={() => {
                      insert(formStore, 'externalStreamAddons', {
                        at: 0,
                        value: {
                          url: '',
                        },
                      });
                    }}
                  >
                    + Add Manifest URL
                  </Button>
                </div>
                <FieldArray name="externalStreamAddons">
                  {(fieldArray) => (
                    <div
                      id={fieldArray.name}
                      class="flex h-80 w-full flex-col gap-2 overflow-y-auto pr-1"
                    >
                      {fieldArray.items.map((item, index) => (
                        <Field
                          name={`externalStreamAddons.${index}.url`}
                          type="string"
                          key={item}
                        >
                          {(field, props) => (
                            <input
                              placeholder="Manifest URL"
                              class="w-full"
                              value={field.value}
                              {...props}
                            />
                          )}
                        </Field>
                      ))}
                    </div>
                  )}
                </FieldArray>
              </div>
            </div>
          </Tab>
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
        </div>
      </Form>
    );
  },
);
