import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { API, httpMock, provideTestHttp, setSession } from '../../../testing/test-helpers';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  function setup(): AuthService {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    return TestBed.inject(AuthService);
  }

  it('inicia sin sesión', () => {
    const auth = setup();
    expect(auth.isAuthenticated()).toBe(false);
    expect(auth.token()).toBeNull();
  });

  it('login guarda la sesión y expone el rol', () => {
    const auth = setup();
    auth.login({ username: 'admin', password: 'x' }).subscribe();
    const req = httpMock().expectOne(`${API}/api/auth/login`);
    expect(req.request.method).toBe('POST');
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush({ token: 'abc', username: 'admin', role: 'ADMIN' });

    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.isAdmin()).toBe(true);
    expect(auth.username()).toBe('admin');
    expect(auth.token()).toBe('abc');
    expect(JSON.parse(localStorage.getItem('ecommerce.session')!).token).toBe('abc');
  });

  it('restaura la sesión desde localStorage', () => {
    setSession('CUSTOMER', 'cliente');
    const auth = setup();
    expect(auth.isAuthenticated()).toBe(true);
    expect(auth.hasRole('CUSTOMER')).toBe(true);
    expect(auth.isAdmin()).toBe(false);
  });

  it('ignora una sesión corrupta', () => {
    localStorage.setItem('ecommerce.session', '{no-json');
    const auth = setup();
    expect(auth.isAuthenticated()).toBe(false);
  });

  it('logout limpia la sesión y redirige a /login', () => {
    setSession();
    const auth = setup();
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    auth.logout();
    expect(auth.isAuthenticated()).toBe(false);
    expect(localStorage.getItem('ecommerce.session')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });

  it('register envía los datos del nuevo usuario', () => {
    const auth = setup();
    const body = { username: 'nuevo', password: '123456', email: 'n@x.com', fullName: 'Nuevo' };
    auth.register(body).subscribe();
    const req = httpMock().expectOne(`${API}/api/auth/register`);
    expect(req.request.body).toEqual(body);
    req.flush({ id: 3, ...body, role: 'CUSTOMER', active: true });
  });
});
