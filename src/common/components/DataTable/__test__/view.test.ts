import { DEFAULT_VIEW, type ColumnDef, type TableView } from 'common/components/DataTable/types';
import { parseView, serializeView } from 'common/components/DataTable/urlState';
import {
  applyView, nextSort, withFilter, withPage, withSearch, withSort
} from 'common/components/DataTable/view';

interface Row { id: number; name: string; age: number; team: string }

const rows: Row[] = Array.from({ length: 30 }, (_, i) => ({
  id: i + 1,
  name: `User ${i + 1}`,
  age: 20 + (i % 10),
  team: i % 3 === 0 ? 'red' : 'blue'
}));

const columns: ColumnDef<Row>[] = [
  {
    key: 'name', header: 'Name', accessor: (r) => r.name, sortable: true
  },
  {
    key: 'age', header: 'Age', accessor: (r) => r.age, sortable: true
  },
  {
    key: 'team', header: 'Team', accessor: (r) => r.team, filter: { type: 'select' }
  }
];

describe('sorting', () => {
  it('cycles ascending → descending → none', () => {
    const asc = nextSort(null, 'age');
    const desc = nextSort(asc, 'age');
    expect(asc).toEqual({ key: 'age', direction: 'asc' });
    expect(desc).toEqual({ key: 'age', direction: 'desc' });
    expect(nextSort(desc, 'age')).toBeNull();
    expect(nextSort(desc, 'name')).toEqual({ key: 'name', direction: 'asc' });
  });

  it('sorts numbers numerically and strings naturally', () => {
    const byAge = applyView(rows, columns, { ...DEFAULT_VIEW, sort: { key: 'age', direction: 'desc' } });
    expect(byAge.rows[0]?.age).toBe(29);
    const byName = applyView(rows, columns, { ...DEFAULT_VIEW, sort: { key: 'name', direction: 'asc' } });
    expect(byName.rows.slice(0, 3).map((r) => r.name)).toEqual(['User 1', 'User 2', 'User 3']);
  });
});

describe('filtering, search and pagination', () => {
  it('combines a column filter with the global search', () => {
    const result = applyView(rows, columns, { ...DEFAULT_VIEW, filters: { team: 'red' }, search: 'user 1' });
    expect(result.rows.map((r) => r.id)).toEqual([1, 10, 13, 16, 19]);
  });

  it('paginates and clamps a page that is out of range', () => {
    expect(applyView(rows, columns, { ...DEFAULT_VIEW, page: 3 })).toMatchObject({
      page: 3, pageCount: 3, from: 21, to: 30
    });
    expect(applyView(rows, columns, { ...DEFAULT_VIEW, page: 99 }).page).toBe(3);
  });

  it('goes back to page 1 when the filter, search or sort changes', () => {
    const onPage3: TableView = withPage(DEFAULT_VIEW, 3);
    expect(withFilter(onPage3, 'team', 'red').page).toBe(1);
    expect(withSearch(onPage3, 'x').page).toBe(1);
    expect(withSort(onPage3, 'age').page).toBe(1);
    expect(withFilter(withFilter(onPage3, 'team', 'red'), 'team', '').filters).toEqual({});
  });
});

describe('URL state', () => {
  it('round-trips a view through the URL', () => {
    const view: TableView = {
      sort: { key: 'age', direction: 'desc' }, search: 'ann', filters: { team: 'red' }, page: 2, pageSize: 25
    };
    const params = serializeView(view);
    expect(params.toString()).toBe('sort=age&dir=desc&q=ann&f.team=red&page=2&size=25');
    expect(parseView(params, columns)).toEqual(view);
  });

  it('ignores invalid or unknown URL values', () => {
    const params = new URLSearchParams('sort=team&page=-2&size=999&f.name=x&f.team=blue');
    expect(parseView(params, columns)).toEqual({ ...DEFAULT_VIEW, filters: { team: 'blue' } });
  });
});
