import { buildUserConfigBuildFromUserConfigBuildMinifiedString } from '../config/build-receivers-from-url';
import type { UserConfigBuildMinifiedString } from '../config/user-config';
import type { PickByArrays, RequireAtLeastOne } from '../helpers/generics';
import type { ManifestReceiverTypes } from '../manifest';
import { EventReceiverServer } from './event-server';
import type { Receiver } from './receiver';
import { convertManifestTypeToLibraryType } from './sync-event';
import type { IDSources, IDs } from './types/id';
import type {
  ManifestCatalogExtraParametersOptions,
  ManifestReceiverTypesReverseMapping,
} from './types/manifest-types';
import type { ReceiverMCITypes } from './types/receivers';
import type { MetaObject } from './types/stremio/meta-object';
import type { MetaPreviewObject } from './types/stremio/meta-preview-object';

export type ReceiverServerConfig<RMPO, RPO> = {
  metaPreviewObject: RMPO;
  metaObject: RPO;
};

export abstract class ReceiverServer<
  MCIT extends ReceiverMCITypes,
> extends EventReceiverServer<MCIT> {
  abstract internalIds: Readonly<Readonly<IDSources[]>[]>;
  abstract receiverTypeReverseMapping: ManifestReceiverTypesReverseMapping<
    MCIT['receiverCatalogType']
  >;

  public userSettings: NonNullable<Receiver<MCIT>['userSettings']>;
  public HAS_INTERNAL_SKIP = true;

  public setUserConfig(
    userSettings: ReceiverServer<MCIT>['userSettings'],
  ): void {
    this.userSettings = userSettings;
  }

  // TODO: Fix this typing at some point
  constructor() {
    super();
    // TODO: Fix this typing at some point
    this.userSettings = null as any;
  }

  public async withUserConfig(
    userConfig: UserConfigBuildMinifiedString<any>,
  ): Promise<typeof this> {
    this.userSettings =
      await buildUserConfigBuildFromUserConfigBuildMinifiedString<any>(
        this,
        userConfig,
      );
    return this;
  }

  abstract getMappingIds(
    id: string,
    source: IDSources,
  ): Promise<RequireAtLeastOne<IDs> | {}>;

  abstract _getMetaPreviews(
    type: MCIT['receiverCatalogType'],
    potentialTypes: MCIT['receiverCatalogType'][],
    status: MCIT['receiverCatalogStatus'],
    options?: ManifestCatalogExtraParametersOptions,
  ): Promise<MCIT['receiverServerConfig']['metaPreviewObject'][]>;

  abstract _getMetaObject(
    ids: PickByArrays<IDs, MCIT['internalIds']>,
    type: MCIT['receiverCatalogType'],
    potentialTypes: MCIT['receiverCatalogType'][],
  ): Promise<MCIT['receiverServerConfig']['metaObject'] | undefined>;

  abstract _convertPreviewObjectToMetaPreviewObject(
    previewObject: MCIT['receiverServerConfig']['metaPreviewObject'],
    type: MCIT['receiverCatalogType'],
    options?: ManifestCatalogExtraParametersOptions,
    index?: number,
  ): Promise<MetaPreviewObject>;

  abstract _convertObjectToMetaObject(
    object: MCIT['receiverServerConfig']['metaObject'],
    ids: PickByArrays<IDs, MCIT['internalIds']>,
    type: MCIT['receiverCatalogType'],
    potentialTypes: ManifestReceiverTypes,
  ): Promise<MetaObject>;

  public async getMetaPreviews(
    type: MCIT['receiverCatalogType'],
    status: MCIT['receiverCatalogStatus'],
    potentialType?: ManifestReceiverTypes,
    options?: ManifestCatalogExtraParametersOptions,
  ): Promise<MetaPreviewObject[]> {
    const result = await this._getMetaPreviews(
      type,
      convertManifestTypeToLibraryType<MCIT>(
        this.receiverTypeMapping,
        potentialType,
      ),
      status,
      options,
    );
    const promises = result
      .filter((_, i) => {
        if (this.HAS_INTERNAL_SKIP) {
          return true;
        }
        if ((options?.skip || 0) <= i && i < (options?.skip || 0) + 100) {
          return true;
        }
        return false;
      })
      .map((x, i) =>
        this._convertPreviewObjectToMetaPreviewObject(x, type, options, i),
      );
    return await Promise.all(promises);
  }

  public async getMetaObject(
    ids: PickByArrays<IDs, MCIT['internalIds']>,
    type: MCIT['receiverCatalogType'],
    potentialType: ManifestReceiverTypes,
  ): Promise<MetaObject | undefined> {
    const result = await this._getMetaObject(
      ids,
      type,
      convertManifestTypeToLibraryType<MCIT>(
        this.receiverTypeMapping,
        potentialType,
      ),
    );
    if (!result) {
      return;
    }
    return await this._convertObjectToMetaObject(
      result,
      ids,
      type,
      potentialType,
    );
  }
}
