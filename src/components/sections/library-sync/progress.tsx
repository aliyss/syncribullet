import { component$ } from '@builder.io/qwik';

import type { SyncLogLevel, SyncProgressState } from '~/utils/sync/all/sync';
import { SYNC_SERVICE_NAMES } from '~/utils/sync/library-item';

import { formatOutcome } from './sync-inputs';

const LOG_CLASS: Record<SyncLogLevel, string> = {
  info: 'text-on-surface-variant',
  success: 'text-primary',
  warning: 'text-amber-200',
  error: 'text-red-300',
};

export interface LibrarySyncProgressProps {
  state: SyncProgressState;
}

export default component$<LibrarySyncProgressProps>(({ state }) => {
  const running = !state.result;
  const percent =
    state.total > 0
      ? Math.min(100, Math.round((state.done / state.total) * 100))
      : 0;

  return (
    <div
      role="status"
      class="flex flex-col gap-2 rounded-xl border border-outline/40 bg-surface-container-low/60 p-3"
    >
      <div class="flex items-center justify-between text-xs text-on-surface-variant">
        <span>{running ? 'Syncing…' : 'Sync finished.'}</span>
        <span class="tabular-nums">
          {state.total
            ? `${String(state.done)} of ${String(state.total)}`
            : 'Preparing…'}
        </span>
      </div>
      <div class="h-2 w-full overflow-hidden rounded-full bg-outline/30">
        <div
          class="h-full rounded-full bg-primary transition-all duration-300"
          style={`width: ${String(percent)}%`}
        />
      </div>
      {state.logs.length > 0 && (
        <div class="max-h-48 overflow-auto rounded-lg bg-background/60 p-2 font-mono text-[11px] leading-5">
          {state.logs.map((log, index) => (
            <p
              key={`${String(index)}-${log.message}`}
              class={LOG_CLASS[log.level]}
            >
              {log.message}
            </p>
          ))}
        </div>
      )}
      {state.result && (
        <div class="flex flex-col gap-1 text-xs text-primary">
          {state.result.results.map((outcome) => (
            <p key={outcome.service}>{formatOutcome(outcome)}</p>
          ))}
          {state.result.errors.map((item) => (
            <p key={item.service} role="alert" class="text-red-300">
              {SYNC_SERVICE_NAMES[item.service]}: {item.message}
            </p>
          ))}
        </div>
      )}
    </div>
  );
});
