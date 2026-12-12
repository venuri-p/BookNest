export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type LoginRequest = {
  username: string;
  password: string;
};

export type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};

export type RegisterResponse = RegisterRequest & {
  id: number;
};

export type StoredSession = {
  accessToken: string;
  refreshToken: string;
};

export type RefreshRequest = {
  refreshToken: string;
};

export type RefreshResponse = StoredSession;
