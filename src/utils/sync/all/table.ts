import type { SyncStatus } from '../library-item';
import type { SyncCellState, SyncRow, SyncServiceSummary } from './compare';

export type RowFilter = 'all' | 'changes' | 'in-sync' | 'unsupported';

export const FILTERS: { key: RowFilter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'changes', label: 'Changes' },
  { key: 'in-sync', label: 'In sync' },
  { key: 'unsupported', label: "Can't sync" },
];

export const STATUS_ICONS: Record<SyncStatus, string> = {
  watching: 'M8 5v14l11-7z',
  completed: 'M9 16.2l-3.5-3.5L4 14.1 9 19 20 7l-1.4-1.4z',
  paused: 'M6 5h4v14H6zM14 5h4v14h-4z',
  planned:
    'M12 2a10 10 0 100 20 10 10 0 000-20zm1 10.6V6h-2v7l5.2 3.1 1-1.7-4.2-2.4z',
  dropped:
    'M18.3 5.7L12 12l6.3 6.3-1.4 1.4L10.6 13.4 4.3 19.7 2.9 18.3 9.2 12 2.9 5.7l1.4-1.4L10.6 10.6l6.3-6.3z',
};

export function cellStatus(
  cell: SyncCellState | undefined,
): SyncStatus | undefined {
  if (!cell || typeof cell === 'string') {
    return undefined;
  }
  return cell.status;
}

export function cellProgress(cell: SyncCellState | undefined): number {
  if (!cell || typeof cell === 'string') {
    return 0;
  }
  return cell.progress;
}

export function progressPercent(progress: number, total?: number): number {
  if (!total) {
    return 0;
  }
  return Math.max(0, Math.min(100, Math.round((progress / total) * 100)));
}

export function progressText(progress: number, total?: number): string {
  return total ? `${String(progress)}/${String(total)}` : String(progress);
}

export function cellChanged(
  row: SyncRow,
  services: SyncServiceSummary[],
): boolean {
  return services.some((service) => row.changed.includes(service.service));
}

export function cellClass(
  cell: SyncCellState | undefined,
  changed: boolean,
): string {
  if (!cell || cell === 'missing') {
    return 'bg-red-500/10 text-red-300';
  }
  if (cell === 'unsupported' || cell === 'source-only') {
    return 'bg-surface-container-high text-outline';
  }
  if (changed) {
    return 'bg-amber-500/10 text-amber-200';
  }
  return 'text-on-surface-variant';
}

export function rowIsInSync(
  row: SyncRow,
  services: SyncServiceSummary[],
): boolean {
  const tracked = services.filter((service) => !service.readOnly);
  if (!tracked.length || cellChanged(row, services)) {
    return false;
  }
  return tracked.every((service) => {
    const cell = row.cells[service.service];
    return Boolean(cell) && typeof cell !== 'string';
  });
}

export function rowHasUnsupported(
  row: SyncRow,
  services: SyncServiceSummary[],
): boolean {
  return services.some(
    (service) => row.cells[service.service] === 'unsupported',
  );
}

export function rowHasMissing(
  row: SyncRow,
  services: SyncServiceSummary[],
): boolean {
  return services.some(
    (service) => !service.readOnly && row.cells[service.service] === 'missing',
  );
}

export function rowMatches(
  row: SyncRow,
  services: SyncServiceSummary[],
  filter: RowFilter,
): boolean {
  if (filter === 'all') {
    return true;
  }
  if (filter === 'changes') {
    return cellChanged(row, services);
  }
  if (filter === 'unsupported') {
    return rowHasUnsupported(row, services);
  }
  return rowIsInSync(row, services);
}

export function countRows(
  rows: SyncRow[],
  services: SyncServiceSummary[],
  filter: RowFilter,
): number {
  return rows.filter((row) => rowMatches(row, services, filter)).length;
}
