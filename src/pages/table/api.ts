import { isRecord } from 'common/types';
import type { UserRow } from 'pages/table/types';

export const USERS_URL = 'https://dummyjson.com/users?limit=0&select=firstName,lastName,email,age,gender,role,company,address';

/** dummyjson has 208 users; each is recombined into this many rows to reach 500+. */
export const EXPAND_FACTOR = 3;

const toUserRow = (v: unknown): UserRow | null => {
  if (!isRecord(v) || !isRecord(v.company) || !isRecord(v.address)) return null;
  const {
    id, firstName, lastName, email, age, gender, role
  } = v;
  const { department } = v.company;
  const { city } = v.address;
  if (
    typeof id !== 'number' || typeof firstName !== 'string' || typeof lastName !== 'string'
    || typeof email !== 'string' || typeof age !== 'number' || typeof gender !== 'string'
    || typeof role !== 'string' || typeof department !== 'string' || typeof city !== 'string'
  ) return null;
  return {
    id, firstName, lastName, email, age, gender, role, department, city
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
  if (!isRecord(body) || !Array.isArray(body.users)) throw new Error('Unexpected response from server');
  const users = body.users.map(toUserRow).filter((u): u is UserRow => u !== null);
  return expandUsers(users, EXPAND_FACTOR);
};
