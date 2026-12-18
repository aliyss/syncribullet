import { $, component$, useSignal, useVisibleTask$ } from '@builder.io/qwik';
import type { PropFunction } from '@builder.io/qwik';

import StremioLogin from '~/components/forms/logins/stremio';

import { preauthString } from '~/utils/auth/preauth';
import { Importers } from '~/utils/importer/types/importers';

export interface StremioSyncAuth {
  authKey: string;
}

export interface LibrarySyncStremioProps {
  auth?: StremioSyncAuth;
  onAuthChange$: PropFunction<(auth?: StremioSyncAuth) => void>;
}

const SETTINGS_KEY = 'importer-settings-stremio';

function extractAuthKey(raw: string): string | undefined {
  try {
    const parsed = JSON.parse(raw) as {
      authKey?: string;
      auth?: { authKey?: string };
    };
    return parsed.auth?.authKey ?? parsed.authKey;
  } catch {
    return undefined;
  }
}

export default component$<LibrarySyncStremioProps>(
  ({ auth, onAuthChange$ }) => {
    const message = useSignal('');

    // eslint-disable-next-line qwik/no-use-visible-task -- Reads the saved login in the browser only.
    useVisibleTask$(() => {
      const raw =
        localStorage.getItem(SETTINGS_KEY) ??
        localStorage.getItem(preauthString(Importers.STREMIO));
      const authKey = raw ? extractAuthKey(raw) : undefined;
      if (authKey) {
        onAuthChange$({ authKey });
      }
    });

    const saveFromPreAuth = $(async () => {
      const raw = localStorage.getItem(preauthString(Importers.STREMIO));
      const authKey = raw ? extractAuthKey(raw) : undefined;
      if (!authKey) {
        message.value = 'Stremio did not return an account key. Try again.';
        return;
      }
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ auth: { authKey } }));
      localStorage.removeItem(preauthString(Importers.STREMIO));
      message.value = '';
      await onAuthChange$({ authKey });
    });

    const disconnect = $(async () => {
      localStorage.removeItem(SETTINGS_KEY);
      localStorage.removeItem(preauthString(Importers.STREMIO));
      message.value = '';
      await onAuthChange$(undefined);
    });

    return (
      <div class="flex flex-col gap-3 rounded-xl border border-outline/40 bg-surface-container-low/50 p-3">
        <div class="flex flex-wrap items-start justify-between gap-2">
          <div class="min-w-0">
            <p class="text-sm font-medium text-on-background">Stremio</p>
            <p class="text-xs text-on-surface-variant">
              Sign in to compare and sync your Stremio library.
            </p>
          </div>
          {auth && (
            <span class="inline-flex items-center gap-2">
              <span class="rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1 text-[11px] font-medium text-primary">
                Connected
              </span>
              <button
                type="button"
                onClick$={disconnect}
                class="rounded-full border border-outline/50 px-2.5 py-1 text-[11px] text-on-surface-variant hover:bg-surface-container-high"
              >
                Disconnect
              </button>
            </span>
          )}
        </div>
        {message.value && (
          <p role="alert" class="text-xs text-red-300">
            {message.value}
          </p>
        )}
        {!auth && <StremioLogin saveFromPreAuth$={saveFromPreAuth} />}
      </div>
    );
  },
);
