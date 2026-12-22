import {
  DEFAULT_VIEW, PAGE_SIZES, type ColumnDef, type PageSize, type TableView
} from 'common/components/DataTable/types';

const FILTER_PREFIX = 'f.';

const isPageSize = (n: number): n is PageSize => (PAGE_SIZES as readonly number[]).includes(n);

/**
 * URL → view. The URL is user input, so anything unknown or malformed
 * (a column that doesn't exist, page=-3, size=999) falls back to the default.
 */
export const parseView = <T>(params: URLSearchParams, columns: readonly ColumnDef<T>[]): TableView => {
  const sortKey = params.get('sort');
  const sortable = columns.find((c) => c.key === sortKey && c.sortable);
  const dir = params.get('dir');
  const page = Number(params.get('page'));
  const size = Number(params.get('size'));

  const filters: Record<string, string> = {};
  columns.forEach((c) => {
    const value = c.filter ? params.get(`${FILTER_PREFIX}${c.key}`) : null;
    if (value) filters[c.key] = value;
  });

  return {
    sort: sortable ? { key: sortable.key, direction: dir === 'desc' ? 'desc' : 'asc' } : null,
    search: params.get('q') ?? '',
    filters,
    page: Number.isInteger(page) && page >= 1 ? page : DEFAULT_VIEW.page,
    pageSize: isPageSize(size) ? size : DEFAULT_VIEW.pageSize
  };
};

/** View → URL. Defaults are left out so links stay short. */
export const serializeView = (view: TableView): URLSearchParams => {
  const params = new URLSearchParams();
  if (view.sort) {
    params.set('sort', view.sort.key);
    params.set('dir', view.sort.direction);
  }
  if (view.search) params.set('q', view.search);
  Object.entries(view.filters).forEach(([key, value]) => {
    if (value) params.set(`${FILTER_PREFIX}${key}`, value);
  });
  if (view.page !== DEFAULT_VIEW.page) params.set('page', String(view.page));
  if (view.pageSize !== DEFAULT_VIEW.pageSize) params.set('size', String(view.pageSize));
  return params;
};
