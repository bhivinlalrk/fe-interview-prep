/** A user row as the table shows it, flattened from the dummyjson response. */
export interface UserRow {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  age: number;
  gender: string;
  role: string;
  department: string;
  city: string;
}

export type UsersState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; users: UserRow[] };
