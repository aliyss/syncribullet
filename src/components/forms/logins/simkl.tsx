import {
  $,
  component$,
  useSignal,
  useTask$,
  useVisibleTask$,
} from '@builder.io/qwik';
import { Link, server$, useLocation, useNavigate } from '@builder.io/qwik-city';

import { useForm } from '@modular-forms/qwik';
import type { SubmitHandler } from '@modular-forms/qwik';

import type { ApiClientForm } from '~/components/sections/configure';

import { preauthString } from '~/utils/auth/preauth';
import { pollSimklCode, requestSimklCode } from '~/utils/auth/simkl';
import { Receivers } from '~/utils/receiver/types/receivers';
import { SimklClientReceiver } from '~/utils/receivers/simkl/recevier-client';
import type {
  SimklCodeResult,
  SimklPreAuth,
} from '~/utils/receivers/simkl/types/auth';

export const getCode = server$(async function (
  redirect_url: string,
  client_id?: string,
) {
  if (!client_id) {
    client_id = this.env.get('PRIVATE_SIMKL_CLIENT_ID');
  }
  if (!client_id) {
    return null;
  }
  try {
    return await requestSimklCode({
      clientId: client_id,
      redirectUrl: redirect_url,
    });
  } catch {
    return null;
  }
});

export const pollCode = server$(async function (
  flow: 'v1' | 'v2',
  client_id: string,
  user_code: string,
  device_code?: string,
) {
  try {
    return await pollSimklCode({
      flow,
      clientId: client_id,
      userCode: user_code,
      deviceCode: device_code,
    });
  } catch {
    return { status: 'pending' as const };
  }
});

export default component$(() => {
  const location = useLocation();
  const nav = useNavigate();
  const [, { Form, Field }] = useForm<ApiClientForm>({
    loader: useSignal({ client_id: '' }),
  });

  const code = useSignal<SimklCodeResult | null>(null);
  const failed = useSignal(false);

  const startCode = $(async (clientId?: string) => {
    try {
      const result = await getCode(
        location.url.origin + '/oauth/simkl/',
        clientId,
      );
      if (!result) {
        failed.value = true;
        return;
      }
      failed.value = false;
      code.value = result;
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(
          preauthString(Receivers.SIMKL),
          JSON.stringify({
            client_id: result.client_id,
            code: result.user_code,
            user_code: result.user_code,
            flow: result.flow,
            device_code: result.device_code,
            verification_uri: result.verification_uri,
            verification_uri_complete: result.verification_uri_complete,
            interval: result.interval,
          } satisfies SimklPreAuth),
        );
      }
    } catch {
      failed.value = true;
    }
  });

  const handleSubmit = $<SubmitHandler<ApiClientForm>>(async (values) => {
    if (!values.client_id) {
      return;
    }
    await startCode(values.client_id);
  });

  const handleOpen = $(() => {
    const current = code.value;
    if (!current) {
      return;
    }
    const url =
      current.verification_uri_complete ??
      `${current.verification_uri.replace(/\/$/, '')}/${current.user_code}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  });

  useTask$(async () => {
    if (!code.value) {
      await startCode();
    }
  });

  // eslint-disable-next-line qwik/no-use-visible-task -- Polling runs only in the browser.
  useVisibleTask$(({ track, cleanup }) => {
    const current = track(() => code.value);
    if (!current) {
      return;
    }
    let stopped = false;
    let timer = 0;
    const isStopped = () => stopped;
    const intervalMs = Math.max(5, current.interval ?? 5) * 1000;
    const tick = async () => {
      if (isStopped()) {
        return;
      }
      const result = await pollCode(
        current.flow,
        current.client_id,
        current.user_code,
        current.device_code,
      );
      if (isStopped()) {
        return;
      }
      if (result.status === 'ok') {
        stopped = true;
        const receiver = new SimklClientReceiver();
        receiver.mergeUserConfig({ auth: result.auth });
        localStorage.removeItem(preauthString(Receivers.SIMKL));
        await nav('/');
        return;
      }
      if (result.status === 'expired') {
        stopped = true;
        failed.value = true;
        return;
      }
      timer = window.setTimeout(tick, intervalMs);
    };
    timer = window.setTimeout(tick, intervalMs);
    cleanup(() => {
      stopped = true;
      window.clearTimeout(timer);
    });
  });

  return (
    <>
      {!code.value ? (
        <Form onSubmit$={handleSubmit}>
          <div class="flex flex-col gap-4 items-center">
            <p>
              <Link
                href="https://simkl.com/settings/developer/"
                class="text-primary"
                target="_blank"
              >
                Create an app
              </Link>{' '}
              with OAuth V2 (device flow) and paste the Client Id. A legacy V1
              PIN app also works. For V1, set the redirect URI to{' '}
              <span class="rounded-full text-primary bg-surface">
                {location.url.protocol +
                  '//' +
                  location.url.host +
                  '/oauth/simkl/'}
              </span>
            </p>
            {failed.value && (
              <p class="text-sm text-red-400">
                Could not start the Simkl login. Try again.
              </p>
            )}
            <Field name="client_id">
              {(field, props) => (
                <input
                  {...props}
                  type="text"
                  value={field.value}
                  placeholder="Client Id"
                  class="h-10 w-full"
                />
              )}
            </Field>
            <button
              type="submit"
              class="inline-flex items-center py-1.5 px-4 text-sm font-medium text-center rounded-xl border border-outline bg-primary text-on-primary"
            >
              Get Code
            </button>
          </div>
        </Form>
      ) : (
        <div class="flex flex-col gap-4 items-center">
          <p class="text-sm opacity-80">
            Open Simkl and confirm this code while the app waits:
          </p>
          <input
            type="text"
            value={code.value.user_code}
            readOnly
            class="h-10 w-full text-center tracking-[0.3em]"
          />
          <div class="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick$={handleOpen}
              class="inline-flex items-center py-1.5 px-4 text-sm font-medium text-center rounded-xl border border-outline bg-primary text-on-primary"
            >
              Open Simkl
            </button>
            <button
              type="button"
              onClick$={() => {
                code.value = null;
                failed.value = false;
              }}
              class="inline-flex items-center py-1.5 px-4 text-sm font-medium text-center rounded-xl border border-outline"
            >
              Use another client
            </button>
          </div>
          {failed.value && (
            <p class="text-sm text-red-400">
              This code expired. Start again with a new code.
            </p>
          )}
        </div>
      )}
    </>
  );
});
