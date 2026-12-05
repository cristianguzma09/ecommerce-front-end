import { HttpClient } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../services/auth.service';
import { API, httpMock, provideTestHttp, setSession } from '../../../testing/test-helpers';

describe('authInterceptor', () => {
  beforeEach(() => localStorage.clear());

  it('agrega el token Bearer cuando hay sesión', () => {
    setSession();
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    TestBed.inject(HttpClient).get(`${API}/api/products`).subscribe();
    const req = httpMock().expectOne(`${API}/api/products`);
    expect(req.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    req.flush([]);
  });

  it('no agrega token sin sesión', () => {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    TestBed.inject(HttpClient).get(`${API}/api/products`).subscribe();
    const req = httpMock().expectOne(`${API}/api/products`);
    expect(req.request.headers.has('Authorization')).toBe(false);
    req.flush([]);
  });

  it('cierra la sesión ante un 401', () => {
    setSession();
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    const auth = TestBed.inject(AuthService);
    const logout = vi.spyOn(auth, 'logout').mockImplementation(() => undefined);
    let failed = false;
    TestBed.inject(HttpClient)
      .get(`${API}/api/orders`)
      .subscribe({ error: () => (failed = true) });
    httpMock()
      .expectOne(`${API}/api/orders`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(logout).toHaveBeenCalled();
    expect(failed).toBe(true);
  });

  it('no cierra sesión por un 401 del login', () => {
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    const logout = vi.spyOn(TestBed.inject(AuthService), 'logout');
    TestBed.inject(HttpClient)
      .post(`${API}/api/auth/login`, {})
      .subscribe({ error: () => undefined });
    httpMock()
      .expectOne(`${API}/api/auth/login`)
      .flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(logout).not.toHaveBeenCalled();
  });
});
