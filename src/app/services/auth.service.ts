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
    const saved = localStorage.getItem(this.storageKey);
    if (!saved) return null;
    try {
      return (JSON.parse(saved) as LoginResponse).user;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  get token(): string | null {
    const saved = localStorage.getItem(this.storageKey);
    if (!saved) return null;
    try {
      return (JSON.parse(saved) as LoginResponse).token;
    } catch {
      localStorage.removeItem(this.storageKey);
      return null;
    }
  }

  login(email: string, password: string): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${environment.apiUrl.replace(/\/+$/, '')}/auth/login`, {
        email,
        password,
      })
      .pipe(tap((response) => localStorage.setItem(this.storageKey, JSON.stringify(response))));
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }
}
