import type { Order, User } from 'pages/auth/types';

interface UserRecord extends User {
  password: string;
}

export const USERS: readonly UserRecord[] = [
  {
    id: 1, username: 'admin', password: 'admin123', name: 'Ada Admin', role: 'admin'
  },
  {
    id: 2, username: 'user', password: 'user123', name: 'Uma User', role: 'user'
  }
];

export const ORDERS: Record<number, Order[]> = {
  1: [
    {
      id: 'A-1001', item: 'Mechanical keyboard', total: 129, status: 'delivered'
    }
  ],
  2: [
    {
      id: 'U-2001', item: 'Wireless mouse', total: 39, status: 'shipped'
    },
    {
      id: 'U-2002', item: 'USB-C hub', total: 59, status: 'pending'
    }
  ]
};

export const toPublicUser = ({ password: _password, ...user }: UserRecord): User => user;
