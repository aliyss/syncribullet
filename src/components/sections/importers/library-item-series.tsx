import type { JSXOutput } from '@builder.io/qwik';

import type { ImporterMCITypes } from '~/utils/importer/types/importers';
import type { ImportCatalogDataUncalculated } from '~/utils/importer/types/user-settings/import-catalogs';

type DiffItem =
  ImporterMCITypes['importData']['importCatalogDataUncalculatedType'];
type Diff2Item = ImportCatalogDataUncalculated<[]>;
type UserDiff = Record<
  string,
  { item: DiffItem; catalogId: string } | undefined
>;

export function renderSeriesFields(props: {
  item: DiffItem;
  diff2Item?: Diff2Item;
  userDiff: UserDiff;
  catalogId: string;
}): JSXOutput {
  const { item, diff2Item, userDiff, catalogId } = props;

  if (!item.info.series) {
    return <></>;
  }

  return (
    <>
      {diff2Item?.info.seriesFullCount?.episode && (
        <div class="flex flex-row w-full gap-1">
          <p class="text-sm">
            Total Episodes:{' '}
            {[diff2Item.info.seriesFullCount.episode || 0].join(' / ')}
          </p>
        </div>
      )}
      <div class="flex flex-row gap-2 items-center py-2 w-full">
        {diff2Item?.info.series && (
          <div class="flex flex-row gap-2 items-center py-2">
            <div class="flex flex-col">
              <div class="flex flex-row w-full justify-between gap-1">
                <p class="text-sm">Season:</p>
                <input
                  class="text-sm bg-transparent"
                  disabled={true}
                  value={[diff2Item.info.series.season || 1].join(' / ')}
                />
              </div>
              <div class="flex flex-row w-full justify-between gap-1">
                <p class="text-sm">Episode:</p>
                <input
                  class="text-sm bg-transparent"
                  disabled={true}
                  value={[diff2Item.info.series.episode || 1].join(' / ')}
                />
              </div>
            </div>
          </div>
        )}
        <div class="flex flex-col w-full">
          <div class="flex flex-row w-full justify-between gap-1">
            <p
              class={`text-sm ${
                (userDiff[item.info.id]?.item.info.series?.season ||
                  item.info.series.season ||
                  0) -
                  (diff2Item?.info.series?.season || 0) >=
                0
                  ? (userDiff[item.info.id]?.item.info.series?.season ||
                      item.info.series.season ||
                      0) -
                      (diff2Item?.info.series?.season || 0) >
                    0
                    ? 'text-success'
                    : ''
                  : 'text-error'
              }`}
            >
              Season:
            </p>
            <input
              class={`text-sm ${userDiff[item.info.id] && userDiff[item.info.id]?.item.info.series?.season !== item.info.series.season ? 'bg-warning' : 'bg-secondary/20'}`}
              value={
                userDiff[item.info.id]?.item.info.series?.season ||
                item.info.series.season ||
                0
              }
              type="number"
              min={0}
              step={1}
              onChange$={(e) => {
                if (!e.target || !('value' in e.target)) {
                  return;
                }
                const value = parseInt(
                  (e.target.value as string).toString() as string,
                );
                if (isNaN(value)) {
                  return;
                }
                userDiff[item.info.id] = {
                  ...(userDiff[item.info.id] || {
                    catalogId: catalogId,
                  }),
                  item: {
                    ...(userDiff[item.info.id]?.item || item),
                    info: {
                      ...(userDiff[item.info.id]?.item.info || item.info),
                      series: {
                        ...(userDiff[item.info.id]?.item.info.series ||
                          item.info.series!),
                        season: value,
                        cinemeta:
                          userDiff[item.info.id]?.item.info.series?.cinemeta ||
                          item.info.series?.cinemeta,
                      },
                    },
                  },
                };
              }}
            />
          </div>
          <div class="flex flex-row w-full justify-between gap-1">
            <p
              class={`text-sm ${
                (userDiff[item.info.id]?.item.info.series?.season ||
                  item.info.series.season ||
                  0) -
                  (diff2Item?.info.series?.season || 0) ==
                  0 &&
                (userDiff[item.info.id]?.item.info.series?.episode ||
                  item.info.series.episode ||
                  0) -
                  (diff2Item?.info.series?.episode || 0) >=
                  0
                  ? (userDiff[item.info.id]?.item.info.series?.episode ||
                      item.info.series.episode ||
                      0) -
                      (diff2Item?.info.series?.episode || 0) >
                    0
                    ? 'text-success'
                    : ''
                  : (userDiff[item.info.id]?.item.info.series?.season ||
                        item.info.series.season ||
                        0) -
                        (diff2Item?.info.series?.season || 0) ==
                      0
                    ? 'text-error'
                    : ''
              }`}
            >
              Episode:
            </p>
            <input
              class={`text-sm ${userDiff[item.info.id] && userDiff[item.info.id]?.item.info.series?.episode !== item.info.series.episode ? 'bg-warning' : 'bg-secondary/20'}`}
              value={
                userDiff[item.info.id]?.item.info.series?.episode ||
                item.info.series.episode ||
                0
              }
              type="number"
              min={0}
              step={1}
              onChange$={(e) => {
                if (!e.target || !('value' in e.target)) {
                  return;
                }
                const value = parseInt(
                  (e.target.value as string).toString() as string,
                );
                if (isNaN(value)) {
                  return;
                }
                userDiff[item.info.id] = {
                  ...(userDiff[item.info.id] || {
                    catalogId: catalogId,
                  }),
                  item: {
                    ...(userDiff[item.info.id]?.item || item),
                    info: {
                      ...(userDiff[item.info.id]?.item.info || item.info),
                      series: {
                        ...(userDiff[item.info.id]?.item.info.series ||
                          item.info.series),
                        episode: value,
                        cinemeta:
                          userDiff[item.info.id]?.item.info.series?.cinemeta ||
                          item.info.series?.cinemeta,
                      },
                    },
                  },
                };
              }}
            />
          </div>
        </div>
      </div>
    </>
  );
}
