import DataTable from 'common/components/DataTable/DataTable';
import { useUrlTableView } from 'common/components/DataTable/useUrlTableView';
import { USER_COLUMNS } from 'pages/table/columns';
import { useUsers } from 'pages/table/useUsers';
import type { UserRow } from 'pages/table/types';
import 'pages/table/table.css';

const getRowId = (u: UserRow) => u.id;

const UsersTablePage = () => {
  const { state, retry } = useUsers();
  const [view, setView] = useUrlTableView(USER_COLUMNS);

  return (
    <section>
      <h1>Users</h1>
      <p className="users__hint">Sort, search, filter or page, then copy the URL. The link restores the exact view.</p>
      {state.status === 'loading' && <p role="status">Loading users…</p>}
      {state.status === 'error' && (
        <div role="alert" className="error">
          <p>{state.message}</p>
          <button type="button" onClick={retry}>Retry</button>
        </div>
      )}
      {state.status === 'success' && (
        <DataTable
          caption="Users"
          rows={state.users}
          columns={USER_COLUMNS}
          getRowId={getRowId}
          view={view}
          onViewChange={setView}
        />
      )}
    </section>
  );
};

export default UsersTablePage;
