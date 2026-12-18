import { component$ } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import type { SyncLeadMode, SyncService } from '~/utils/sync/library-item';
import { SYNC_SERVICE_NAMES } from '~/utils/sync/library-item';

const MODES: { key: SyncLeadMode; label: string }[] = [
  { key: 'source', label: 'By source' },
  { key: 'updated', label: 'By last updated' },
  { key: 'progress', label: 'By progress' },
];

export interface LibrarySyncLeadProps {
  services: SyncService[];
  mode: SyncLeadMode;
  source?: SyncService;
  disabled?: boolean;
  onModeChange$: PropFunction<(mode: SyncLeadMode) => void>;
  onSourceChange$: PropFunction<(source: SyncService) => void>;
}

export default component$<LibrarySyncLeadProps>(
  ({ services, mode, source, disabled, onModeChange$, onSourceChange$ }) => {
    return (
      <div class="flex flex-col gap-2 rounded-xl border border-outline/40 bg-surface-container-low/50 p-3">
        <p class="text-sm font-medium text-on-background">
          Choose which library leads
        </p>
        <div class="flex flex-wrap items-center gap-2">
          {MODES.map((item) => (
            <button
              key={item.key}
              type="button"
              disabled={disabled}
              aria-pressed={mode === item.key}
              onClick$={() => onModeChange$(item.key)}
              class={`rounded-full border px-3 py-1 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                mode === item.key
                  ? 'border-primary/40 bg-primary/15 text-primary'
                  : 'border-outline/40 text-on-surface-variant hover:bg-surface-container-high'
              }`}
            >
              {item.label}
            </button>
          ))}
          {mode === 'source' && (
            <select
              disabled={disabled || !services.length}
              value={source ?? ''}
              onChange$={(event) =>
                onSourceChange$(
                  (event.target as HTMLSelectElement).value as SyncService,
                )
              }
              class="rounded-lg border border-outline/50 px-2.5 py-1 text-xs text-on-background"
            >
              {services.map((service) => (
                <option key={service} value={service}>
                  {SYNC_SERVICE_NAMES[service]}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>
    );
  },
);
