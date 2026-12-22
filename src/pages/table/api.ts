import * as yup from 'yup';
import { guardFor } from 'common/schema';
import type { UserRow } from 'pages/table/types';

export const USERS_URL = 'https://dummyjson.com/users?limit=0&select=firstName,lastName,email,age,gender,role,company,address';

/** dummyjson has 208 users; each is recombined into this many rows to reach 500+. */
export const EXPAND_FACTOR = 3;

/** The parts of a dummyjson user the table needs; nested fields are flattened in toUserRow. */
const apiUserSchema = yup.object({
  id: yup.number().required(),
  firstName: yup.string().required(),
  lastName: yup.string().required(),
  email: yup.string().required(),
  age: yup.number().required(),
  gender: yup.string().required(),
  role: yup.string().required(),
  company: yup.object({ department: yup.string().required() }).required(),
  address: yup.object({ city: yup.string().required() }).required()
});
const isApiUser = guardFor(apiUserSchema);
const isUsersResponse = guardFor(yup.object({ users: yup.array().required() }));

const toUserRow = (v: unknown): UserRow | null => {
  if (!isApiUser(v)) return null;
  // Explicit fields: strict validation returns the original object, which may carry extra keys.
  return {
    id: v.id,
    firstName: v.firstName,
    lastName: v.lastName,
    email: v.email,
    age: v.age,
    gender: v.gender,
    role: v.role,
    department: v.company.department,
    city: v.address.city
  };
};

/**
 * Builds a larger demo dataset from the real users. Copy k pairs each first
 * name with a different user's last name, so rows aren't exact duplicates.
 */
export const expandUsers = (users: readonly UserRow[], factor: number): UserRow[] => {
  const n = users.length;
  return Array.from({ length: n * factor }, (_, index) => {
    const copy = Math.floor(index / n);
    const base = users[index % n];
    const donor = users[(index + copy * 37) % n];
    if (!base || !donor) throw new Error('expandUsers: index out of range');
    if (copy === 0) return base;
    const { lastName } = donor;
    return {
      ...base,
      id: index + 1,
      lastName,
      email: `${base.firstName}.${lastName}.${copy}@example.com`.toLowerCase(),
      age: 18 + ((base.age + copy * 7) % 50)
    };
  });
};

export const fetchUsers = async (signal: AbortSignal): Promise<UserRow[]> => {
  const res = await fetch(USERS_URL, { signal });
  if (!res.ok) throw new Error(`Could not load users (${res.status})`);
  const body: unknown = await res.json();
  if (!isUsersResponse(body)) throw new Error('Unexpected response from server');
  const users = body.users.map(toUserRow).filter((u): u is UserRow => u !== null);
  return expandUsers(users, EXPAND_FACTOR);
};
