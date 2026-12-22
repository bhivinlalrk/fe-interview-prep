import type { ReactNode } from 'react';

export type SortDirection = 'asc' | 'desc';

export interface SortState {
  key: string;
  direction: SortDirection;
}

export const PAGE_SIZES = [10, 25, 50] as const;
export type PageSize = typeof PAGE_SIZES[number];

export type CellValue = string | number | boolean | null | undefined;

export interface ColumnFilter {
  type: 'select';
  /** Fixed options. When left out, options are the distinct values found in the rows. */
  options?: readonly string[];
}

/** Describes one column. The table is configured entirely through these. */
export interface ColumnDef<T> {
  key: string;
  header: string;
  /** The raw value used for sorting, searching and filtering. */
  accessor: (row: T) => CellValue;
  /** Optional custom rendering. Defaults to the accessor value. */
  cell?: (row: T) => ReactNode;
  sortable?: boolean;
  /** Included in the global search. Defaults to true. */
  searchable?: boolean;
  filter?: ColumnFilter;
  align?: 'left' | 'right';
}

/** Everything that describes what the user is looking at. Serialisable to a URL. */
export interface TableView {
  sort: SortState | null;
  search: string;
  filters: Record<string, string>;
  page: number;
  pageSize: PageSize;
}

export const DEFAULT_VIEW: TableView = {
  sort: null,
  search: '',
  filters: {},
  page: 1,
  pageSize: 10
};
