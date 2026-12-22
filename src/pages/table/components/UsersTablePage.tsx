import {
  Alert, Button, Heading, HStack, Spinner, Text
} from '@chakra-ui/react';
import DataTable from 'common/components/DataTable/DataTable';
import { useUrlTableView } from 'common/components/DataTable/useUrlTableView';
import { USER_COLUMNS } from 'pages/table/columns';
import { useUsers } from 'pages/table/useUsers';
import type { UserRow } from 'pages/table/types';

const getRowId = (u: UserRow) => u.id;

const UsersTablePage = () => {
  const { state, retry } = useUsers();
  const [view, setView] = useUrlTableView(USER_COLUMNS);

  return (
    <section className="space-y-4">
      <div>
        <Heading as="h1" size="2xl">Users</Heading>
        <Text color="fg.muted">Sort, search, filter or page, then copy the URL. The link restores the exact view.</Text>
      </div>
      {state.status === 'loading' && (
        <HStack role="status" color="fg.muted">
          <Spinner size="sm" />
          <Text>Loading users…</Text>
        </HStack>
      )}
      {state.status === 'error' && (
        <Alert.Root status="error" role="alert">
          <Alert.Indicator />
          <Alert.Content>
            <Alert.Description>{state.message}</Alert.Description>
          </Alert.Content>
          <Button size="xs" variant="outline" onClick={retry}>Retry</Button>
        </Alert.Root>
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
