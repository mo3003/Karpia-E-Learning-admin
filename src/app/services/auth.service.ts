import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map, tap } from 'rxjs';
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
  data: {
    user: AuthUser;
    token: { accessToken: string };
  };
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
          const user = response.data.user;
          // A successful response from the admin login endpoint is the server's
          // confirmation that this account may enter the admin application.
          const roles = user.roles?.length
            ? user.roles
            : this.readRoles(response.data.token.accessToken) ?? ['ADMIN'];
          return {
            user: { ...user, roles, role: user.role ?? roles?.[0] },
            token: response.data.token.accessToken,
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
