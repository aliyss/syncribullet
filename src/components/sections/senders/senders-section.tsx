import { component$, useSignal } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import { Button } from '~/components/buttons/button';

import type { Senders } from '~/utils/sender/types/senders';
import { senderInfo } from '~/utils/senders/stremio/constants';

export interface SendersSectionProps {
  url?: string;
  onClick$: PropFunction<(id: Senders) => void>;
}

export default component$<SendersSectionProps>(({ onClick$, url }) => {
  const copied = useSignal(false);

  return (
    <section class="rounded-2xl border border-outline/40 bg-gradient-to-br from-surface-container-low/80 to-surface-container/60 p-6 shadow-lg shadow-black/20 backdrop-blur md:p-8">
      <div class="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div class="max-w-md">
          <span class="text-[11px] font-semibold tracking-[0.18em] text-primary uppercase">
            Step 2 · Install
          </span>
          <h2 class="mt-2 text-xl font-semibold tracking-tight text-on-background md:text-2xl">
            Add to Stremio
          </h2>
          <p class="mt-1 text-sm text-on-surface-variant">
            Your configuration is packed into the install link. Reinstall
            whenever you change a setting.
          </p>
        </div>
        <div class="flex w-full flex-col gap-3 md:w-80">
          <Button
            type="button"
            backgroundColour="bg-primary"
            borderColour="border-primary"
            class="text-on-primary"
            icon={senderInfo.icon}
            onClick$={() => onClick$(senderInfo.id)}
          >
            Install in Stremio
          </Button>
          {url && (
            <div class="flex items-center gap-2">
              <input
                class="w-full truncate font-mono text-xs"
                value={url}
                readOnly
                aria-label="Install link"
              />
              <Button
                type="button"
                backgroundColour="bg-surface-container-high"
                borderColour="border-outline/60"
                class="shrink-0 text-on-surface"
                onClick$={async () => {
                  try {
                    await navigator.clipboard.writeText(url);
                    copied.value = true;
                  } catch {
                    copied.value = false;
                  }
                }}
              >
                {copied.value ? 'Copied' : 'Copy'}
              </Button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
});
