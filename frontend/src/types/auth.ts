export type UserRole = 'ADMIN' | 'USER' | 'STORE_OWNER';

export type AuthUser = {
  id: string;
  email: string;
  role: UserRole;
};

export type AuthResponse = {
  accessToken: string;
  user: AuthUser;
};
