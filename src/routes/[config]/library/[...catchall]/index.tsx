import type { RequestHandler } from '@builder.io/qwik-city';

import { handleAddonEvent } from '~/utils/events/dispatch';

export const onGet: RequestHandler = async ({
  json,
  params,
  env,
  headers,
  cacheControl,
}) => {
  cacheControl({ noStore: true });
  headers.set('Cache-Control', 'no-store');
  headers.set('Access-Control-Allow-Origin', '*');
  headers.set('Access-Control-Allow-Methods', 'OPTIONS,GET,PUT,POST,DELETE');
  headers.set(
    'Access-Control-Allow-Headers',
    'Origin, X-Requested-With, Content-Type, Accept, x-client-key, x-client-token, x-client-secret, Authorization',
  );
  headers.set('Access-Control-Allow-Credentials', 'true');

  const result = await handleAddonEvent({
    kind: 'library',
    configString: params.config,
    catchall: params.catchall,
    encryptionKey:
      env.get('PRIVATE_ENCRYPTION_KEY') ||
      '__SECRET_DOM_DO_NOT_USE_OR_YOU_WILL_BE_FIRED',
  });
  if (result.failures) {
    console.error(
      `Library event sync failed for ${String(result.failures)} receiver(s).`,
    );
  }
  json(result.status, { success: result.status === 200 });
};
