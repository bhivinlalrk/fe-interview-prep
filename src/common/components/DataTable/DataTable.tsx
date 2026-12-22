import { useMemo } from 'react';
import {
  Button, Card, Field, IconButton, NativeSelect, Table, Text
} from '@chakra-ui/react';
import { PAGE_SIZES, type ColumnDef, type TableView } from 'common/components/DataTable/types';
import {
  distinctValues, filterRows, paginate, sortRows, toText,
  withFilter, withPage, withPageSize, withSearch, withSort
} from 'common/components/DataTable/view';
import TableSearch from 'common/components/DataTable/TableSearch';
import { useStableValue } from 'common/hooks/useStableValue';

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
 * view lives (URL, memory, server) and passes it in. Chakra's Table is used for
 * markup and styling only; sorting, filtering and paging are done here.
 */
function DataTable<T>({
  rows, columns, getRowId, view, onViewChange, caption
}: DataTableProps<T>) {
  // The view is re-parsed from the URL on every navigation, so `sort` and `filters`
  // are new objects even when only the page changed. Keep them stable by content,
  // otherwise the memo below would re-filter and re-sort on every page change.
  const sort = useStableValue(view.sort, view.sort ? `${view.sort.key}:${view.sort.direction}` : '');
  const filters = useStableValue(
    view.filters,
    JSON.stringify(Object.entries(view.filters).sort(([a], [b]) => a.localeCompare(b)))
  );

  // Memoised in two layers, so changing page doesn't re-filter or re-sort.
  const processed = useMemo(
    () => sortRows(filterRows(rows, columns, filters, view.search), columns, sort),
    [rows, columns, filters, view.search, sort]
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
    <Card.Root overflow="hidden">
      <div className="flex flex-wrap items-end gap-3 border-b border-gray-200 p-3">
        <TableSearch value={view.search} onChange={(q) => onViewChange(withSearch(view, q))} />
        {filterColumns.map(({ column, options }) => (
          <Field.Root key={column.key} width="auto">
            <Field.Label textStyle="xs" color="fg.muted">{column.header}</Field.Label>
            <NativeSelect.Root size="sm" width="40">
              <NativeSelect.Field
                value={view.filters[column.key] ?? ''}
                onChange={(e) => onViewChange(withFilter(view, column.key, e.target.value))}
              >
                <option value="">All</option>
                {options.map((o) => <option key={o} value={o}>{o}</option>)}
              </NativeSelect.Field>
              <NativeSelect.Indicator />
            </NativeSelect.Root>
          </Field.Root>
        ))}
      </div>

      <Table.ScrollArea maxH="65vh">
        <Table.Root size="sm" stickyHeader interactive>
          <Table.Caption className="sr-only">{caption}</Table.Caption>
          <Table.Header>
            <Table.Row bg="gray.50">
              {columns.map((c) => (
                <Table.ColumnHeader
                  key={c.key}
                  scope="col"
                  aria-sort={c.sortable ? ariaSort(c.key) : undefined}
                  textAlign={c.align === 'right' ? 'end' : 'start'}
                  whiteSpace="nowrap"
                >
                  {c.sortable ? (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 font-semibold hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-600"
                      onClick={() => onViewChange(withSort(view, c.key))}
                    >
                      {c.header}
                      <span aria-hidden="true" className={view.sort?.key === c.key ? 'text-xs text-blue-600' : 'text-xs text-gray-400'}>
                        {view.sort?.key === c.key ? SORT_ICON[view.sort.direction] : '↕'}
                      </span>
                    </button>
                  ) : c.header}
                </Table.ColumnHeader>
              ))}
            </Table.Row>
          </Table.Header>
          <Table.Body>
            {page.rows.map((row) => (
              <Table.Row key={getRowId(row)}>
                {columns.map((c) => (
                  <Table.Cell key={c.key} textAlign={c.align === 'right' ? 'end' : 'start'} whiteSpace="nowrap">
                    {c.cell ? c.cell(row) : toText(c.accessor(row))}
                  </Table.Cell>
                ))}
              </Table.Row>
            ))}
            {page.total === 0 && (
              <Table.Row>
                <Table.Cell colSpan={columns.length} textAlign="center" py="8" color="fg.muted">No matching rows.</Table.Cell>
              </Table.Row>
            )}
          </Table.Body>
        </Table.Root>
      </Table.ScrollArea>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 p-3">
        <Text textStyle="sm" color="fg.muted" aria-live="polite">{`Showing ${page.from}–${page.to} of ${page.total}`}</Text>
        <Field.Root orientation="horizontal" width="auto" gap="2">
          <Field.Label textStyle="sm" whiteSpace="nowrap">Rows per page</Field.Label>
          <NativeSelect.Root size="sm" width="20">
            <NativeSelect.Field
              value={view.pageSize}
              onChange={(e) => {
                const size = PAGE_SIZES.find((n) => n === Number(e.target.value));
                if (size) onViewChange(withPageSize(view, size));
              }}
            >
              {PAGE_SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </NativeSelect.Field>
            <NativeSelect.Indicator />
          </NativeSelect.Root>
        </Field.Root>
        <nav aria-label="Pagination" className="flex items-center gap-1">
          <IconButton size="sm" variant="ghost" onClick={() => onViewChange(withPage(view, 1))} disabled={page.page <= 1} aria-label="First page">«</IconButton>
          <Button size="sm" variant="outline" onClick={() => onViewChange(withPage(view, page.page - 1))} disabled={page.page <= 1}>Previous</Button>
          <Text textStyle="sm" px="2" whiteSpace="nowrap">{`Page ${page.page} of ${page.pageCount}`}</Text>
          <Button size="sm" variant="outline" onClick={() => onViewChange(withPage(view, page.page + 1))} disabled={page.page >= page.pageCount}>Next</Button>
          <IconButton size="sm" variant="ghost" onClick={() => onViewChange(withPage(view, page.pageCount))} disabled={page.page >= page.pageCount} aria-label="Last page">»</IconButton>
        </nav>
      </div>
    </Card.Root>
  );
}

export default DataTable;
