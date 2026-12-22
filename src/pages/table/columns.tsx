import { Badge } from '@chakra-ui/react';
import type { ColumnDef } from 'common/components/DataTable/types';
import type { UserRow } from 'pages/table/types';

const ROLE_COLORS: Record<string, string> = { admin: 'red', moderator: 'orange', user: 'gray' };

/**
 * Defined at module level so the array keeps the same identity across renders;
 * the table's memoised steps depend on it.
 */
export const USER_COLUMNS: readonly ColumnDef<UserRow>[] = [
  {
    key: 'id', header: 'ID', accessor: (u) => u.id, sortable: true, searchable: false, align: 'right'
  },
  {
    key: 'name', header: 'Name', accessor: (u) => `${u.firstName} ${u.lastName}`, sortable: true
  },
  {
    key: 'email', header: 'Email', accessor: (u) => u.email, sortable: true
  },
  {
    key: 'age', header: 'Age', accessor: (u) => u.age, sortable: true, searchable: false, align: 'right'
  },
  {
    key: 'gender', header: 'Gender', accessor: (u) => u.gender, sortable: true, filter: { type: 'select' }
  },
  {
    key: 'role',
    header: 'Role',
    accessor: (u) => u.role,
    sortable: true,
    filter: { type: 'select', options: ['admin', 'moderator', 'user'] },
    cell: (u) => <Badge colorPalette={ROLE_COLORS[u.role] ?? 'gray'}>{u.role}</Badge>
  },
  {
    key: 'department', header: 'Department', accessor: (u) => u.department, sortable: true, filter: { type: 'select' }
  },
  {
    key: 'city', header: 'City', accessor: (u) => u.city, sortable: true
  }
];
