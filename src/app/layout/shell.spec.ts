import { TestBed } from '@angular/core/testing';
import { provideTestHttp, setSession } from '../../testing/test-helpers';
import { Shell } from './shell';

describe('Shell', () => {
  beforeEach(() => localStorage.clear());

  it('muestra el menú de administración al ADMIN', async () => {
    setSession('ADMIN', 'admin');
    TestBed.configureTestingModule({ imports: [Shell], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Inventario');
    expect(text).toContain('Auditoría');
    expect(text).toContain('admin');
  });

  it('oculta el menú de administración al CUSTOMER', async () => {
    setSession('CUSTOMER', 'cliente');
    TestBed.configureTestingModule({ imports: [Shell], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(Shell);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Productos');
    expect(text).not.toContain('Inventario');
    expect(text).not.toContain('Usuarios');
  });
});
