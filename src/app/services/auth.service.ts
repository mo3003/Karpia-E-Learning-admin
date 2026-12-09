import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../environment/environment';

export interface AuthUser {
  id?: number;
  name: string;
  email: string;
  role?: string;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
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
      .post<LoginResponse>(`${environment.apiUrl.replace(/\/+$/, '')}/auth/login`, {
        email,
        password,
      })
      .pipe(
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
}
