import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, RouterStateSnapshot, UrlTree } from '@angular/router';
import { provideTestHttp, setSession } from '../../../testing/test-helpers';
import { authGuard, guestGuard, roleGuard } from './auth.guard';

function run(guard: typeof authGuard, data: Record<string, unknown> = {}) {
  const route = { data } as unknown as ActivatedRouteSnapshot;
  return TestBed.runInInjectionContext(() => guard(route, {} as RouterStateSnapshot));
}

function redirect(result: unknown): string {
  return (result as UrlTree).toString();
}

describe('Guards', () => {
  beforeEach(() => localStorage.clear());

  const setup = () => TestBed.configureTestingModule({ providers: provideTestHttp() });

  it('authGuard redirige a /login sin sesión', () => {
    setup();
    expect(redirect(run(authGuard))).toBe('/login');
  });

  it('authGuard permite con sesión', () => {
    setSession();
    setup();
    expect(run(authGuard)).toBe(true);
  });

  it('guestGuard redirige a /products si ya hay sesión', () => {
    setSession();
    setup();
    expect(redirect(run(guestGuard))).toBe('/products');
  });

  it('guestGuard permite sin sesión', () => {
    setup();
    expect(run(guestGuard)).toBe(true);
  });

  it('roleGuard permite al ADMIN', () => {
    setSession('ADMIN');
    setup();
    expect(run(roleGuard, { role: 'ADMIN' })).toBe(true);
  });

  it('roleGuard bloquea al CUSTOMER en rutas de ADMIN', () => {
    setSession('CUSTOMER', 'cliente');
    setup();
    expect(redirect(run(roleGuard, { role: 'ADMIN' }))).toBe('/products');
  });

  it('roleGuard redirige a /login sin sesión', () => {
    setup();
    expect(redirect(run(roleGuard, { role: 'ADMIN' }))).toBe('/login');
  });
});
