import { useMemo } from 'react';
import {
  PAGE_SIZES, type ColumnDef, type TableView
} from 'common/components/DataTable/types';
import {
  distinctValues, filterRows, paginate, sortRows, toText,
  withFilter, withPage, withPageSize, withSearch, withSort
} from 'common/components/DataTable/view';
import TableSearch from 'common/components/DataTable/TableSearch';
import 'common/components/DataTable/DataTable.css';

interface DataTableProps<T> {
  rows: readonly T[];
  columns: readonly ColumnDef<T>[];
  getRowId: (row: T) => string | number;
  view: TableView;
  onViewChange: (view: TableView) => void;
  caption: string;
}

const SORT_ICON = { asc: '▲', desc: '▼' } as const;

/**
 * Generic, controlled table: it owns no view state. The caller decides where the
 * view lives (URL, memory, server) and passes it in.
 */
function DataTable<T>({
  rows, columns, getRowId, view, onViewChange, caption
}: DataTableProps<T>) {
  // Memoised in two layers, so changing page doesn't re-filter or re-sort.
  const processed = useMemo(
    () => sortRows(filterRows(rows, columns, view.filters, view.search), columns, view.sort),
    [rows, columns, view.filters, view.search, view.sort]
  );
  const page = useMemo(() => paginate(processed, view.page, view.pageSize), [processed, view.page, view.pageSize]);

  const filterColumns = useMemo(
    () => columns.filter((c) => c.filter).map((c) => ({ column: c, options: c.filter?.options ?? distinctValues(rows, c) })),
    [rows, columns]
  );

  const ariaSort = (key: string) => {
    if (view.sort?.key !== key) return 'none';
    return view.sort.direction === 'asc' ? 'ascending' : 'descending';
  };

  return (
    <div className="dt">
      <div className="dt-toolbar">
        <TableSearch value={view.search} onChange={(q) => onViewChange(withSearch(view, q))} />
        {filterColumns.map(({ column, options }) => (
          <div key={column.key} className="dt-filter">
            <label htmlFor={`dt-filter-${column.key}`}>{column.header}</label>
            <select
              id={`dt-filter-${column.key}`}
              value={view.filters[column.key] ?? ''}
              onChange={(e) => onViewChange(withFilter(view, column.key, e.target.value))}
            >
              <option value="">All</option>
              {options.map((o) => <option key={o} value={o}>{o}</option>)}
            </select>
          </div>
        ))}
      </div>

      <div className="dt-scroll">
        <table>
          <caption className="visually-hidden">{caption}</caption>
          <thead>
            <tr>
              {columns.map((c) => (
                <th
                  key={c.key}
                  scope="col"
                  aria-sort={c.sortable ? ariaSort(c.key) : undefined}
                  className={c.align === 'right' ? 'dt-right' : undefined}
                >
                  {c.sortable ? (
                    <button type="button" className="dt-sort" onClick={() => onViewChange(withSort(view, c.key))}>
                      {c.header}
                      <span aria-hidden="true" className="dt-sort__icon">
                        {view.sort?.key === c.key ? SORT_ICON[view.sort.direction] : '↕'}
                      </span>
                    </button>
                  ) : c.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {page.rows.map((row) => (
              <tr key={getRowId(row)}>
                {columns.map((c) => (
                  <td key={c.key} className={c.align === 'right' ? 'dt-right' : undefined}>
                    {c.cell ? c.cell(row) : toText(c.accessor(row))}
                  </td>
                ))}
              </tr>
            ))}
            {page.total === 0 && (
              <tr>
                <td colSpan={columns.length} className="dt-empty">No matching rows.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="dt-footer">
        <span aria-live="polite">{`Showing ${page.from}–${page.to} of ${page.total}`}</span>
        <div className="dt-size">
          <label htmlFor="dt-page-size">Rows per page</label>
          <select
            id="dt-page-size"
            value={view.pageSize}
            onChange={(e) => {
              const size = PAGE_SIZES.find((n) => n === Number(e.target.value));
              if (size) onViewChange(withPageSize(view, size));
            }}
          >
            {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>
        <nav aria-label="Pagination" className="dt-pages">
          <button type="button" onClick={() => onViewChange(withPage(view, 1))} disabled={page.page <= 1} aria-label="First page">«</button>
          <button type="button" onClick={() => onViewChange(withPage(view, page.page - 1))} disabled={page.page <= 1}>Previous</button>
          <span>{`Page ${page.page} of ${page.pageCount}`}</span>
          <button type="button" onClick={() => onViewChange(withPage(view, page.page + 1))} disabled={page.page >= page.pageCount}>Next</button>
          <button type="button" onClick={() => onViewChange(withPage(view, page.pageCount))} disabled={page.page >= page.pageCount} aria-label="Last page">»</button>
        </nav>
      </div>
    </div>
  );
}

export default DataTable;
