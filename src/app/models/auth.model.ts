export interface AuthUser {
  id?: number;
  userId?: number;
  adminId?: number;
  name?: string;
  username?: string;
  email: string;
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  role?: string;
  roles?: string[];
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export interface ApiLoginResponse {
  success?: boolean;
  message?: string;
  errors?: Record<string, unknown> | null;
  data?: {
    user?: AuthUser;
    token?: { accessToken?: string };
  } | null;
}

export interface ApiUserResponse {
  data?: AuthUser | { user?: AuthUser } | null;
  user?: AuthUser;
}