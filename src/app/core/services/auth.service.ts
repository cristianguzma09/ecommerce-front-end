import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginRequest, LoginResponse, RegisterRequest, Role, User } from '../models';
import { API_BASE_URL } from './api-config';

const STORAGE_KEY = 'ecommerce.session';

export interface Session {
  token: string;
  username: string;
  role: Role;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly baseUrl = `${inject(API_BASE_URL)}/api/auth`;

  private readonly sessionSignal = signal<Session | null>(this.readSession());

  readonly session = this.sessionSignal.asReadonly();
  readonly isAuthenticated = computed(() => this.sessionSignal() !== null);
  readonly isAdmin = computed(() => this.sessionSignal()?.role === 'ADMIN');
  readonly username = computed(() => this.sessionSignal()?.username ?? '');

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http
      .post<LoginResponse>(`${this.baseUrl}/login`, request)
      .pipe(
        tap((res) =>
          this.saveSession({ token: res.token, username: res.username, role: res.role }),
        ),
      );
  }

  register(request: RegisterRequest): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/register`, request);
  }

  logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    this.sessionSignal.set(null);
    void this.router.navigate(['/login']);
  }

  token(): string | null {
    return this.sessionSignal()?.token ?? null;
  }

  hasRole(role: Role): boolean {
    return this.sessionSignal()?.role === role;
  }

  private saveSession(session: Session): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.sessionSignal.set(session);
  }

  private readSession(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        return null;
      }
      const session = JSON.parse(raw) as Session;
      return session?.token ? session : null;
    } catch {
      return null;
    }
  }
}
