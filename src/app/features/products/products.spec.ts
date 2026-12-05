import { ComponentRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { API, httpMock, product, provideTestHttp, setSession } from '../../../testing/test-helpers';
import { ProductForm } from './product-form/product-form';
import { ProductList } from './product-list/product-list';

describe('ProductList', () => {
  beforeEach(() => localStorage.clear());

  async function create(role: 'ADMIN' | 'CUSTOMER') {
    setSession(role);
    TestBed.configureTestingModule({ imports: [ProductList], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(ProductList);
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/products`)
      .flush([product(), product({ id: 2, name: 'Gorra', active: false })]);
    await fixture.whenStable();
    return fixture;
  }

  it('lista los productos y muestra acciones al ADMIN', async () => {
    const fixture = await create('ADMIN');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.textContent).toContain('Nuevo producto');
    expect(el.textContent).toContain('Desactivar');
  });

  it('oculta las acciones de administración al CUSTOMER', async () => {
    const fixture = await create('CUSTOMER');
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).not.toContain('Nuevo producto');
    expect(el.textContent).not.toContain('Editar');
  });

  it('busca por criterios', async () => {
    const fixture = await create('ADMIN');
    const el = fixture.nativeElement as HTMLElement;
    const name = el.querySelector('#f-name') as HTMLInputElement;
    name.value = '  gorra ';
    name.dispatchEvent(new Event('input'));
    const active = el.querySelector('#f-active') as HTMLSelectElement;
    active.value = 'false';
    active.dispatchEvent(new Event('change'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    const req = httpMock().expectOne((r) => r.url === `${API}/api/products`);
    expect(req.request.params.get('name')).toBe('gorra');
    expect(req.request.params.get('active')).toBe('false');
    req.flush([]);
    await fixture.whenStable();
    expect(el.textContent).toContain('No se encontraron productos');
  });

  it('limpia los filtros y vuelve a buscar', async () => {
    const fixture = await create('ADMIN');
    (fixture.nativeElement as HTMLElement)
      .querySelector<HTMLButtonElement>('.filter-actions .btn-secondary')!
      .click();
    const req = httpMock().expectOne((r) => r.url === `${API}/api/products`);
    expect(req.request.params.keys().length).toBe(0);
    req.flush([]);
  });

  it('desactiva un producto tras confirmar', async () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fixture = await create('ADMIN');
    (fixture.nativeElement as HTMLElement).querySelector<HTMLButtonElement>('.btn-danger')!.click();
    httpMock()
      .expectOne({ method: 'DELETE', url: `${API}/api/products/1` })
      .flush(null);
    httpMock().expectOne(`${API}/api/products`).flush([]);
  });
});

describe('ProductForm', () => {
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    setSession();
    TestBed.configureTestingModule({ imports: [ProductForm], providers: provideTestHttp() });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  it('crea un producto con stock inicial', async () => {
    const fixture = TestBed.createComponent(ProductForm);
    await fixture.whenStable();
    const form = (fixture.componentInstance as unknown as { form: ProductForm['form'] }).form;
    form.setValue({
      name: 'Taza',
      description: 'Cerámica',
      category: 'Hogar',
      price: 20000,
      initialStock: 15,
      active: true,
    });
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    const req = httpMock().expectOne({ method: 'POST', url: `${API}/api/products` });
    expect(req.request.body.initialStock).toBe(15);
    req.flush(product());
    expect(navigate).toHaveBeenCalledWith(['/products']);
  });

  it('no envía si el precio es inválido', async () => {
    const fixture = TestBed.createComponent(ProductForm);
    await fixture.whenStable();
    (fixture.nativeElement as HTMLElement)
      .querySelector('form')!
      .dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    httpMock().expectNone(`${API}/api/products`);
    expect(fixture.nativeElement.textContent).toContain('El nombre es obligatorio');
  });

  it('carga y actualiza un producto existente', async () => {
    const fixture = TestBed.createComponent(ProductForm);
    (fixture.componentRef as ComponentRef<ProductForm>).setInput('id', '1');
    fixture.detectChanges();
    httpMock().expectOne(`${API}/api/products/1`).flush(product());
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect((el.querySelector('#name') as HTMLInputElement).value).toBe('Camiseta');
    expect(el.querySelector('#initialStock')).toBeNull();
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/products/1` });
    expect(req.request.body.initialStock).toBeUndefined();
    req.flush(product());
  });
});
