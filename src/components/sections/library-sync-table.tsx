import { component$, useSignal } from '@builder.io/qwik';

import type { SyncRow, SyncServiceSummary } from '~/utils/sync/all/compare';
import type { RowFilter } from '~/utils/sync/all/table';
import {
  FILTERS,
  STATUS_ICONS,
  cellClass,
  cellProgress,
  cellStatus,
  countRows,
  progressPercent,
  progressText,
  rowHasMissing,
  rowMatches,
} from '~/utils/sync/all/table';
import { SYNC_SERVICE_NAMES } from '~/utils/sync/library-item';

export interface LibrarySyncTableProps {
  services: SyncServiceSummary[];
  rows: SyncRow[];
}

export default component$<LibrarySyncTableProps>(({ services, rows }) => {
  const activeFilter = useSignal<RowFilter>('changes');

  if (!rows.length) {
    return (
      <p class="rounded-xl border border-outline/40 bg-surface-container-low/60 px-3 py-2 text-xs text-on-surface-variant">
        No items found in the connected libraries.
      </p>
    );
  }

  const counts: Record<RowFilter, number> = {
    all: rows.length,
    changes: countRows(rows, services, 'changes'),
    'in-sync': countRows(rows, services, 'in-sync'),
    unsupported: countRows(rows, services, 'unsupported'),
  };
  const filteredRows = rows.filter((row) =>
    rowMatches(row, services, activeFilter.value),
  );

  return (
    <div class="flex flex-col gap-2">
      <div class="flex flex-wrap items-center gap-1.5">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            type="button"
            aria-pressed={activeFilter.value === filter.key}
            onClick$={() => {
              activeFilter.value = filter.key;
            }}
            class={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
              activeFilter.value === filter.key
                ? 'border-primary/40 bg-primary/15 text-primary'
                : 'border-outline/40 text-on-surface-variant hover:bg-surface-container-high'
            }`}
          >
            {filter.label}
            <span class="rounded-full bg-surface-container-high px-1.5 text-[10px] tabular-nums">
              {counts[filter.key]}
            </span>
          </button>
        ))}
        <span class="ml-auto text-[11px] text-outline">
          Showing {filteredRows.length} of {rows.length}
        </span>
      </div>

      {!filteredRows.length ? (
        <p class="rounded-xl border border-outline/40 bg-surface-container-low/60 px-3 py-2 text-xs text-on-surface-variant">
          No items match this filter.
        </p>
      ) : (
        <div class="max-h-[26rem] overflow-auto rounded-xl border border-outline/40 bg-surface-container-low/50">
          <table class="w-full min-w-[40rem] table-fixed border-collapse text-left text-xs">
            <thead class="sticky top-0 z-10 bg-surface-container-high/95 text-[11px] tracking-wide text-on-surface-variant uppercase backdrop-blur">
              <tr>
                <th class="w-[42%] px-3 py-2 font-semibold">Item</th>
                <th class="w-[14%] px-3 py-2 font-semibold">Merged</th>
                {services.map((service) => (
                  <th
                    key={service.service}
                    class="px-3 py-2 font-semibold whitespace-nowrap"
                  >
                    <span class="inline-flex items-center gap-1.5">
                      <span class="inline-grid h-4 w-4 shrink-0 place-items-center rounded-full bg-primary/15 text-[9px] font-bold text-primary">
                        {SYNC_SERVICE_NAMES[service.service].slice(0, 1)}
                      </span>
                      {SYNC_SERVICE_NAMES[service.service]}
                    </span>
                    <span class="mt-0.5 block truncate font-normal text-outline normal-case">
                      {service.readOnly
                        ? 'source only'
                        : `${String(service.changeCount)} changes${
                            service.unsupportedCount
                              ? ` · ${String(service.unsupportedCount)} can't sync`
                              : ''
                          }`}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody class="divide-y divide-outline/30">
              {filteredRows.map((row, index) => (
                <tr
                  key={`${String(index)}-${row.item.service}-${String(
                    row.item.ids.anilist ??
                      row.item.ids.kitsu ??
                      row.item.ids.simkl ??
                      row.item.title,
                  )}`}
                  class="align-middle hover:bg-surface-container-high/40"
                >
                  <td class="px-3 py-2">
                    <div class="flex min-w-0 items-center gap-2">
                      {row.item.poster ? (
                        <img
                          src={row.item.poster}
                          alt=""
                          width="24"
                          height="32"
                          class="h-8 w-6 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <span class="grid h-8 w-6 shrink-0 place-items-center rounded bg-surface-container-high text-[10px] text-outline">
                          ?
                        </span>
                      )}
                      <div class="min-w-0 flex-1">
                        <p
                          class="truncate font-medium text-on-background"
                          title={row.item.title}
                        >
                          {row.item.title}
                        </p>
                        <p class="truncate text-[10px] tracking-wide text-outline uppercase">
                          {row.item.type}
                          {rowHasMissing(row, services) ? ' · missing' : ''}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td class="px-3 py-2 text-on-surface">
                    <div class="flex min-w-0 flex-col gap-1">
                      <span class="flex items-center gap-1">
                        <svg
                          viewBox="0 0 24 24"
                          class="h-3.5 w-3.5 shrink-0"
                          fill="currentColor"
                          aria-hidden="true"
                        >
                          <path d={STATUS_ICONS[row.item.status]} />
                        </svg>
                        <span class="truncate">{row.item.status}</span>
                        <span class="ml-auto text-[9px] text-primary">
                          {SYNC_SERVICE_NAMES[row.item.service]}
                        </span>
                      </span>
                      <div class="flex items-center gap-1.5">
                        <div class="h-1 w-12 overflow-hidden rounded-full bg-outline/30">
                          <div
                            class="h-full rounded-full bg-primary"
                            style={`width: ${String(
                              progressPercent(
                                row.item.progress,
                                row.item.totalEpisodes,
                              ),
                            )}%`}
                          />
                        </div>
                        <span class="text-[10px] text-outline tabular-nums">
                          {progressText(
                            row.item.progress,
                            row.item.totalEpisodes,
                          )}
                        </span>
                      </div>
                    </div>
                  </td>
                  {services.map((service) => {
                    const cell = row.cells[service.service];
                    const changed = row.changed.includes(service.service);
                    const status = cellStatus(cell);
                    return (
                      <td
                        key={service.service}
                        class={`px-3 py-2 ${cellClass(cell, changed)}`}
                      >
                        {!cell || cell === 'missing' ? (
                          <span class="inline-flex items-center gap-1">
                            <svg
                              viewBox="0 0 24 24"
                              class="h-3.5 w-3.5 shrink-0"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M7 11h10v2H7z" />
                            </svg>
                            <span>Missing</span>
                          </span>
                        ) : cell === 'source-only' ? (
                          <span
                            class="inline-flex items-center gap-1"
                            title="This item is not in the Stremio library"
                          >
                            <svg
                              viewBox="0 0 24 24"
                              class="h-3.5 w-3.5 shrink-0"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M7 11h10v2H7z" />
                            </svg>
                            <span>—</span>
                          </span>
                        ) : cell === 'unsupported' ? (
                          <span class="inline-flex items-center gap-1">
                            <svg
                              viewBox="0 0 24 24"
                              class="h-3.5 w-3.5 shrink-0"
                              fill="currentColor"
                              aria-hidden="true"
                            >
                              <path d="M5 4l15 15-1.4 1.4L3.6 5.4z" />
                            </svg>
                            <span>Can't sync</span>
                          </span>
                        ) : (
                          <div class="flex min-w-0 flex-col gap-1">
                            <span class="flex items-center gap-1">
                              <svg
                                viewBox="0 0 24 24"
                                class="h-3.5 w-3.5 shrink-0"
                                fill="currentColor"
                                aria-hidden="true"
                              >
                                <path d={STATUS_ICONS[status ?? 'planned']} />
                              </svg>
                              <span class="truncate">{cell.status}</span>
                              {changed && (
                                <span class="ml-auto rounded bg-amber-400/20 px-1 text-[9px] font-semibold text-amber-200">
                                  diff
                                </span>
                              )}
                            </span>
                            <div class="flex items-center gap-1.5">
                              <div class="h-1 w-12 overflow-hidden rounded-full bg-outline/30">
                                <div
                                  class={`h-full rounded-full ${
                                    changed ? 'bg-amber-400' : 'bg-primary'
                                  }`}
                                  style={`width: ${String(
                                    progressPercent(
                                      cellProgress(cell),
                                      row.item.totalEpisodes,
                                    ),
                                  )}%`}
                                />
                              </div>
                              <span class="text-[10px] text-outline tabular-nums">
                                {progressText(
                                  cellProgress(cell),
                                  row.item.totalEpisodes,
                                )}
                              </span>
                            </div>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
});
