import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { API, httpMock, provideTestHttp } from '../../../testing/test-helpers';
import { Login } from './login/login';
import { Register } from './register/register';

function type(el: HTMLElement, selector: string, value: string): void {
  const input = el.querySelector(selector) as HTMLInputElement;
  input.value = value;
  input.dispatchEvent(new Event('input'));
}

describe('Login', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [Login], providers: provideTestHttp() });
  });

  it('no envía el formulario si está vacío', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    httpMock().expectNone(`${API}/api/auth/login`);
    expect(fixture.nativeElement.textContent).toContain('El usuario es obligatorio');
  });

  it('inicia sesión y navega a productos', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    type(el, '#username', 'admin');
    type(el, '#password', 'Admin123!');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    httpMock()
      .expectOne(`${API}/api/auth/login`)
      .flush({ token: 't', username: 'admin', role: 'ADMIN' });
    expect(navigate).toHaveBeenCalledWith(['/products']);
  });

  it('muestra el error de credenciales', async () => {
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    type(el, '#username', 'admin');
    type(el, '#password', 'mala');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    httpMock()
      .expectOne(`${API}/api/auth/login`)
      .flush(
        { status: 401, message: 'Credenciales inválidas' },
        { status: 401, statusText: 'Unauthorized' },
      );
    await fixture.whenStable();
    expect(el.querySelector('[role=alert]')?.textContent).toContain('Credenciales inválidas');
  });
});

describe('Register', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ imports: [Register], providers: provideTestHttp() });
  });

  it('valida el correo y la contraseña', async () => {
    const fixture = TestBed.createComponent(Register);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    type(el, '#email', 'no-es-correo');
    type(el, '#password', '123');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    httpMock().expectNone(`${API}/api/auth/register`);
    expect(el.textContent).toContain('Ingresa un correo válido');
    expect(el.textContent).toContain('al menos 6 caracteres');
  });

  it('crea la cuenta y vuelve al login', async () => {
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Register);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    type(el, '#fullName', 'Ana Pérez');
    type(el, '#email', 'ana@correo.com');
    type(el, '#username', 'ana');
    type(el, '#password', 'secreto1');
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    const req = httpMock().expectOne(`${API}/api/auth/register`);
    expect(req.request.body).toEqual({
      fullName: 'Ana Pérez',
      email: 'ana@correo.com',
      username: 'ana',
      password: 'secreto1',
    });
    req.flush({ id: 5 });
    expect(navigate).toHaveBeenCalledWith(['/login']);
  });
});
