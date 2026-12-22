import type {
  CellValue, ColumnDef, PageSize, SortState, TableView
} from 'common/components/DataTable/types';

const toText = (value: CellValue): string => (value === null || value === undefined ? '' : String(value));

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

const compareValues = (a: CellValue, b: CellValue): number => {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return collator.compare(toText(a), toText(b));
};

/* ---------- pure data steps: filter → search → sort → paginate ---------- */

export const filterRows = <T>(
  rows: readonly T[],
  columns: readonly ColumnDef<T>[],
  filters: TableView['filters'],
  search: string
): T[] => {
  const active = columns
    .filter((c) => c.filter && filters[c.key])
    .map((c) => ({ column: c, value: filters[c.key] }));
  const query = search.trim().toLowerCase();
  const searchable = columns.filter((c) => c.searchable !== false);

  return rows.filter((row) => (
    active.every(({ column, value }) => toText(column.accessor(row)) === value)
    && (!query || searchable.some((c) => toText(c.accessor(row)).toLowerCase().includes(query)))
  ));
};

export const sortRows = <T>(rows: readonly T[], columns: readonly ColumnDef<T>[], sort: SortState | null): T[] => {
  const column = sort && columns.find((c) => c.key === sort.key);
  if (!sort || !column) return [...rows];
  const factor = sort.direction === 'asc' ? 1 : -1;
  // Array.prototype.sort is stable, so equal values keep their original order.
  return [...rows].sort((a, b) => factor * compareValues(column.accessor(a), column.accessor(b)));
};

export interface PageResult<T> {
  rows: T[];
  page: number;
  pageCount: number;
  total: number;
  from: number;
  to: number;
}

export const paginate = <T>(rows: readonly T[], page: number, pageSize: number): PageResult<T> => {
  const total = rows.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount); // a shared link may point past the end
  const start = (safePage - 1) * pageSize;
  const pageRows = rows.slice(start, start + pageSize);
  return {
    rows: pageRows,
    page: safePage,
    pageCount,
    total,
    from: total === 0 ? 0 : start + 1,
    to: start + pageRows.length
  };
};

export const applyView = <T>(rows: readonly T[], columns: readonly ColumnDef<T>[], view: TableView): PageResult<T> => (
  paginate(sortRows(filterRows(rows, columns, view.filters, view.search), columns, view.sort), view.page, view.pageSize)
);

/* ---------- view transitions: anything that changes the result set resets to page 1 ---------- */

/** none → ascending → descending → none */
export const nextSort = (current: SortState | null, key: string): SortState | null => {
  if (!current || current.key !== key) return { key, direction: 'asc' };
  if (current.direction === 'asc') return { key, direction: 'desc' };
  return null;
};

export const withSort = (view: TableView, key: string): TableView => ({ ...view, sort: nextSort(view.sort, key), page: 1 });

export const withSearch = (view: TableView, search: string): TableView => ({ ...view, search, page: 1 });

export const withFilter = (view: TableView, key: string, value: string): TableView => {
  const filters = { ...view.filters };
  if (value) filters[key] = value;
  else delete filters[key];
  return { ...view, filters, page: 1 };
};

export const withPageSize = (view: TableView, pageSize: PageSize): TableView => ({ ...view, pageSize, page: 1 });

export const withPage = (view: TableView, page: number): TableView => ({ ...view, page });

export const distinctValues = <T>(rows: readonly T[], column: ColumnDef<T>): string[] => (
  [...new Set(rows.map((r) => toText(column.accessor(r))).filter(Boolean))].sort(collator.compare)
);

export { toText };
