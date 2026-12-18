import { component$, useVisibleTask$ } from '@builder.io/qwik';
import { server$, useNavigate } from '@builder.io/qwik-city';

import { preauthString } from '~/utils/auth/preauth';
import { pollSimklCode } from '~/utils/auth/simkl';
import { SimklClientReceiver } from '~/utils/receivers/simkl/recevier-client';
import type { SimklPreAuth } from '~/utils/receivers/simkl/types/auth';

export const validateCode = server$(async function (
  flow: 'v1' | 'v2',
  code: string,
  client_id?: string,
  device_code?: string,
) {
  if (!client_id) {
    client_id = this.env.get('PRIVATE_SIMKL_CLIENT_ID');
  }
  if (!client_id) {
    return null;
  }
  try {
    return await pollSimklCode({
      flow,
      clientId: client_id,
      userCode: code,
      deviceCode: device_code,
    });
  } catch {
    return null;
  }
});

export default component$(() => {
  const nav = useNavigate();
  useVisibleTask$(async () => {
    const simklReceiver = new SimklClientReceiver();
    const preAuthId = preauthString(simklReceiver.receiverInfo.id);

    let parsedPreAuth: SimklPreAuth | null = null;
    try {
      const preAuth = window.localStorage.getItem(preAuthId);
      if (!preAuth) {
        throw new Error('No PreAuth for simkl.');
      }
      parsedPreAuth = JSON.parse(preAuth);
    } catch (e) {
      console.error(e);
    }

    if (!parsedPreAuth) {
      throw new Error('No PreAuth for simkl.');
    }

    const userCode = parsedPreAuth.user_code ?? parsedPreAuth.code;
    if (!parsedPreAuth.client_id || !userCode) {
      throw new Error('No Client Id or Code found for simkl.');
    }

    const result = await validateCode(
      parsedPreAuth.flow ?? 'v1',
      userCode,
      parsedPreAuth.client_id,
      parsedPreAuth.device_code,
    );
    if (!result || result.status !== 'ok') {
      throw new Error('No Access Token found for simkl.');
    }

    simklReceiver.mergeUserConfig({ auth: result.auth });
    window.localStorage.removeItem(preAuthId);
    nav('/');
  });
  return <></>;
});
