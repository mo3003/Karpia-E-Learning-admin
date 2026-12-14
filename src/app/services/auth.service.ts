import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, switchMap, tap } from 'rxjs';
import { environment } from '../environment/environment';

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

interface ApiLoginResponse {
  success?: boolean;
  message?: string;
  errors?: Record<string, unknown> | null;
  data?: {
    user?: AuthUser;
    token?: { accessToken?: string };
  } | null;
}

interface ApiUserResponse {
  data?: AuthUser | { user?: AuthUser } | null;
  user?: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly storageKey = 'karpia.auth';

  get currentUser(): AuthUser | null {
    return this.readSavedAuth()?.user ?? null;
  }

  get token(): string | null {
    return this.readSavedAuth()?.token ?? null;
  }

  login(email: string, password: string, rememberMe = false): Observable<LoginResponse> {
    return this.http
      .post<ApiLoginResponse>(`${environment.apiUrl.replace(/\/+$/, '')}/auth/login/admin`, {
        email,
        password,
      })
      .pipe(
        map((response) => {
          const user = response.data?.user;
          const token = response.data?.token?.accessToken;
          if (response.success === false || !user || !token) {
            const validationErrors = Object.entries(response.errors ?? {})
              .flatMap(([, detail]) => {
                const messages = Array.isArray(detail) ? detail : [detail];
                return messages
                  .filter((message): message is string => typeof message === 'string' && Boolean(message.trim()))
                  .map((message) => message.trim());
              })
              .join(' ');
            throw new Error(validationErrors || response.message || 'Login failed. Check your details and try again.');
          }
          // A successful response from the admin login endpoint is the server's
          // confirmation that this account may enter the admin application.
          const roles = user.roles?.length
            ? user.roles
            : this.readRoles(token) ?? ['ADMIN'];
          return {
            user: { ...user, roles, role: user.role ?? roles?.[0] },
            token,
          } satisfies LoginResponse;
        }),
        tap((response) => {
          localStorage.removeItem(this.storageKey);
          sessionStorage.removeItem(this.storageKey);
          const storage = rememberMe ? localStorage : sessionStorage;
          storage.setItem(this.storageKey, JSON.stringify(response));
        })
      );
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
    sessionStorage.removeItem(this.storageKey);
  }

  getMyProfile(): Observable<AuthUser> {
    return this.http
      .get<ApiUserResponse | AuthUser>(`${environment.apiUrl.replace(/\/+$/, '')}/users/me`)
      .pipe(
        map((response) => this.unwrapUser(response)),
        tap((user) => this.replaceCurrentUser({
          ...user,
          name: user.name || [user.firstName, user.lastName].filter(Boolean).join(' '),
        }))
      );
  }

  updateMyProfile(
    profile: Pick<AuthUser, 'firstName' | 'lastName' | 'username' | 'email' | 'phoneNumber'>
  ): Observable<AuthUser> {
    return this.http
      .put<unknown>(
        `${environment.apiUrl.replace(/\/+$/, '')}/users/me`,
        profile
      )
      .pipe(switchMap(() => this.getMyProfile()));
  }

  private replaceCurrentUser(user: AuthUser): void {
    const saved = this.readSavedAuth();
    if (!saved) return;

    const updatedUser: AuthUser = {
      ...user,
      role: user.role ?? saved.user.role,
      roles: user.roles?.length
        ? user.roles
        : user.role
          ? [user.role]
          : saved.user.roles,
    };
    const updated = { ...saved, user: updatedUser };
    const storage = localStorage.getItem(this.storageKey) ? localStorage : sessionStorage;
    storage.setItem(this.storageKey, JSON.stringify(updated));
  }

  private unwrapUser(response: ApiUserResponse | AuthUser | null, fallback?: Partial<AuthUser>): AuthUser {
    if (!response) {
      return { ...(this.currentUser ?? { email: '' }), ...fallback };
    }

    if ('data' in response) {
      const data = response.data;
      if (data && 'user' in data && data.user) return data.user;
      if (data && 'email' in data) return data;
    }
    if ('user' in response && response.user) return response.user;
    if ('email' in response) return response;

    return { ...(this.currentUser ?? { email: '' }), ...fallback };
  }

  private readSavedAuth(): LoginResponse | null {
    const storage = localStorage.getItem(this.storageKey)
      ? localStorage
      : sessionStorage;
    const saved = storage.getItem(this.storageKey);
    if (!saved) return null;

    try {
      return JSON.parse(saved) as LoginResponse;
    } catch {
      storage.removeItem(this.storageKey);
      return null;
    }
  }

  private readRoles(token: string): string[] | undefined {
    try {
      const payload = token.split('.')[1];
      if (!payload) return undefined;
      const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
      const normalized = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
      const claims = JSON.parse(atob(normalized)) as { roles?: unknown; role?: unknown };
      const roles = claims.roles ?? claims.role;
      if (typeof roles === 'string') return [roles];
      return Array.isArray(roles)
        ? roles.filter((role): role is string => typeof role === 'string')
        : undefined;
    } catch {
      return undefined;
    }
  }
}
