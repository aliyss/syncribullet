import type { RequestHandler } from '@builder.io/qwik-city';

import type { MetaCatchAll } from '~/utils/catchall/types/meta';
import { decryptCompressToUserConfigBuildMinifiedStrings } from '~/utils/config/build-receivers-from-url';
import { resolveSyncReceivers } from '~/utils/receiver/resolve-sync';
import { createIDsFromCatalogString } from '~/utils/receiver/types/catalog-id';

export const onGet: RequestHandler = async ({
  json,
  params,
  env,
  redirect,
  query,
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

  const redirectQuery = query.get('r');
  const redirectUrl = redirectQuery ? decodeURIComponent(redirectQuery) : null;

  const config = decryptCompressToUserConfigBuildMinifiedStrings(
    params.config,
    env.get('PRIVATE_ENCRYPTION_KEY') ||
      '__SECRET_DOM_DO_NOT_USE_OR_YOU_WILL_BE_FIRED',
  );
  const [userConfig] = Array.isArray(config) ? config : [config, {}];

  const [potentialReceiverType, metaProgress] = params.catchall
    .slice(0, -'.json'.length)
    .split('/') as MetaCatchAll;

  if (!potentialReceiverType || !metaProgress) {
    if (redirectUrl) {
      throw redirect(302, redirectUrl);
    }
    json(200, { subtitles: [] });
    return;
  }

  const ids = createIDsFromCatalogString(metaProgress);
  if (!Object.keys(ids.ids).length) {
    if (redirectUrl) {
      throw redirect(302, redirectUrl);
    }
    json(200, { subtitles: [] });
    return;
  }

  const receiversAsList = await resolveSyncReceivers({
    userConfig,
    ids,
    potentialType: potentialReceiverType,
  });
  if (receiversAsList.length <= 0) {
    if (redirectUrl) {
      throw redirect(302, redirectUrl);
    }
    json(200, { subtitles: [] });
    return;
  }

  for (const receiverEntry of receiversAsList) {
    try {
      await receiverEntry.receiver.syncMetaObject(
        receiverEntry.ids,
        receiverEntry.receiver.receiverTypeReverseMapping[
          potentialReceiverType
        ] as never,
        potentialReceiverType,
      );
    } catch (e) {
      console.error(e);
    }
  }
  if (redirectUrl) {
    throw redirect(302, redirectUrl);
  }
  json(200, { subtitles: [] });
};
