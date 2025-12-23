import { User, UserRole } from './types';

// Mock Current Tenant ID (SaaS isolation)
export const CURRENT_TENANT_ID = 'business_01';

// Initial Mock Users to simulate WordPress Users
export const MOCK_USERS: User[] = [
  {
    id: 'wp_admin_1',
    name: 'Sarah Owner',
    role: UserRole.ADMIN,
    avatar: 'https://picsum.photos/id/64/200/200',
    tenantId: CURRENT_TENANT_ID
  },
  {
    id: 'wp_user_2',
    name: 'John Sales',
    role: UserRole.EMPLOYEE,
    avatar: 'https://picsum.photos/id/91/200/200',
    tenantId: CURRENT_TENANT_ID
  },
  {
    id: 'wp_user_3',
    name: 'Jane Support',
    role: UserRole.EMPLOYEE,
    avatar: 'https://picsum.photos/id/177/200/200',
    tenantId: CURRENT_TENANT_ID
  },
  {
    id: 'wp_user_4',
    name: 'Mike Tech',
    role: UserRole.EMPLOYEE,
    avatar: 'https://picsum.photos/id/338/200/200',
    tenantId: CURRENT_TENANT_ID
  }
];

export const INITIAL_BROADCAST_LISTS = [
  {
    id: 'list_1',
    name: 'Sales Team',
    ownerId: 'wp_admin_1',
    memberIds: ['wp_user_2']
  },
  {
    id: 'list_2',
    name: 'All Staff',
    ownerId: 'wp_admin_1',
    memberIds: ['wp_user_2', 'wp_user_3', 'wp_user_4']
  }
];
