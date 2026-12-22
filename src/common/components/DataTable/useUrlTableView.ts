import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { ColumnDef, TableView } from 'common/components/DataTable/types';
import { parseView, serializeView } from 'common/components/DataTable/urlState';

/**
 * The URL is the single source of truth for the table view. Nothing is
 * copied into React state, so a shared link and back/forward both just work.
 */
export const useUrlTableView = <T>(columns: readonly ColumnDef<T>[]): [TableView, (next: TableView) => void] => {
  const [params, setParams] = useSearchParams();

  const view = useMemo(() => parseView(params, columns), [params, columns]);

  const setView = useCallback((next: TableView) => {
    setParams(serializeView(next)); // push: every change is a history entry
  }, [setParams]);

  return [view, setView];
};
