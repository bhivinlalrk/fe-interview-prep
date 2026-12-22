import { useState } from 'react';
import userEvent from '@testing-library/user-event';
import { render, screen } from 'test/utils';
import DataTable from 'common/components/DataTable/DataTable';
import { DEFAULT_VIEW, type ColumnDef, type TableView } from 'common/components/DataTable/types';

interface Row { id: number; score: number }

const rows: Row[] = Array.from({ length: 40 }, (_, i) => ({ id: i + 1, score: (i * 7) % 40 }));

describe('DataTable memoisation', () => {
  it('does not re-sort when only the page changes', async () => {
    // The accessor is only called while filtering/sorting (the cell has its own renderer).
    const accessor = vi.fn((r: Row) => r.score);
    const columns: ColumnDef<Row>[] = [
      {
        key: 'id', header: 'ID', accessor: (r) => r.id, searchable: false
      },
      {
        key: 'score', header: 'Score', accessor, cell: (r) => r.score, sortable: true, searchable: false
      }
    ];

    // Mimics useUrlTableView: every change produces brand-new sort/filters objects.
    const Harness = () => {
      const [view, setView] = useState<TableView>({ ...DEFAULT_VIEW, sort: { key: 'score', direction: 'asc' } });
      return (
        <DataTable
          caption="Scores"
          rows={rows}
          columns={columns}
          getRowId={(r) => r.id}
          view={view}
          onViewChange={(next) => setView({ ...next, sort: next.sort && { ...next.sort }, filters: { ...next.filters } })}
        />
      );
    };

    const user = userEvent.setup();
    render(<Harness />);
    expect(accessor).toHaveBeenCalled();
    accessor.mockClear();

    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Page 2 of 4')).toBeInTheDocument();
    expect(accessor).not.toHaveBeenCalled();

    await user.click(screen.getByRole('button', { name: /score/i }));
    expect(accessor).toHaveBeenCalled(); // a real sort change still re-sorts
  });
});
