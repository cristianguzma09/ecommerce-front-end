import { ComponentRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { API, httpMock, product, provideTestHttp, setSession } from '../../testing/test-helpers';
import { AuditList } from './audit/audit-list';
import {
  DiscountConfigPage,
  dateRangeValidator,
  toApiValue,
  toInputValue,
} from './discounts/discount-config';
import { InventoryList } from './inventory/inventory-list';
import { Reports } from './reports/reports';
import { UserForm } from './users/user-form/user-form';
import { UserList } from './users/user-list/user-list';
import { FormControl, FormGroup } from '@angular/forms';

beforeEach(() => {
  localStorage.clear();
  setSession('ADMIN', 'admin');
});

describe('InventoryList', () => {
  it('actualiza la cantidad de un producto', async () => {
    TestBed.configureTestingModule({ imports: [InventoryList], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(InventoryList);
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/inventory`)
      .flush([{ productId: 1, productName: 'Camiseta', quantity: 3 }]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelector('tr.low-stock')).toBeTruthy();
    const input = el.querySelector('input.qty') as HTMLInputElement;
    input.value = '25';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button')!.click();
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/inventory/1` });
    expect(req.request.body).toEqual({ quantity: 25 });
    req.flush({ productId: 1, productName: 'Camiseta', quantity: 25 });
    await fixture.whenStable();
    expect(el.querySelector('tr.low-stock')).toBeNull();
  });

  it('rechaza cantidades negativas', async () => {
    TestBed.configureTestingModule({ imports: [InventoryList], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(InventoryList);
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/inventory`)
      .flush([{ productId: 1, productName: 'A', quantity: 3 }]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input.qty') as HTMLInputElement;
    input.value = '-1';
    input.dispatchEvent(new Event('input'));
    el.querySelector<HTMLButtonElement>('button')!.click();
    httpMock().expectNone(`${API}/api/inventory/1`);
  });
});

describe('Usuarios', () => {
  it('UserList lista y elimina usuarios, sin permitir eliminarse a sí mismo', async () => {
    TestBed.configureTestingModule({ imports: [UserList], providers: provideTestHttp() });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fixture = TestBed.createComponent(UserList);
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/users`)
      .flush([
        {
          id: 1,
          username: 'admin',
          email: 'a@x.com',
          fullName: 'Admin',
          role: 'ADMIN',
          active: true,
        },
        {
          id: 2,
          username: 'cliente',
          email: 'c@x.com',
          fullName: 'Cliente',
          role: 'CUSTOMER',
          active: true,
        },
      ]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('.btn-danger').length).toBe(1);
    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    httpMock()
      .expectOne({ method: 'DELETE', url: `${API}/api/users/2` })
      .flush(null);
    await fixture.whenStable();
    expect(el.querySelectorAll('tbody tr').length).toBe(1);
  });

  it('UserForm crea un usuario', async () => {
    TestBed.configureTestingModule({ imports: [UserForm], providers: provideTestHttp() });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(UserForm);
    await fixture.whenStable();
    const form = (fixture.componentInstance as unknown as { form: UserForm['form'] }).form;
    form.setValue({
      username: 'ana',
      fullName: 'Ana',
      email: 'ana@x.com',
      password: '123456',
      role: 'ADMIN',
      active: true,
    });
    fixture.componentInstance.save();
    const req = httpMock().expectOne({ method: 'POST', url: `${API}/api/users` });
    expect(req.request.body.password).toBe('123456');
    req.flush({});
    expect(navigate).toHaveBeenCalledWith(['/users']);
  });

  it('UserForm en edición no exige ni envía contraseña vacía', async () => {
    TestBed.configureTestingModule({ imports: [UserForm], providers: provideTestHttp() });
    vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
    const fixture = TestBed.createComponent(UserForm);
    (fixture.componentRef as ComponentRef<UserForm>).setInput('id', '2');
    fixture.detectChanges();
    httpMock().expectOne(`${API}/api/users/2`).flush({
      id: 2,
      username: 'cliente',
      email: 'c@x.com',
      fullName: 'Cliente',
      role: 'CUSTOMER',
      active: true,
    });
    await fixture.whenStable();
    fixture.componentInstance.save();
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/users/2` });
    expect(req.request.body.password).toBeUndefined();
    expect(req.request.body.username).toBe('cliente');
    req.flush({});
  });
});

describe('Reports', () => {
  it('muestra los tres reportes', async () => {
    TestBed.configureTestingModule({ imports: [Reports], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(Reports);
    fixture.detectChanges();
    httpMock().expectOne(`${API}/api/reports/active-products`).flush([product()]);
    httpMock()
      .expectOne(`${API}/api/reports/top-products`)
      .flush([{ productId: 1, productName: 'Camiseta', totalQuantity: 12, totalSales: 600000 }]);
    httpMock()
      .expectOne(`${API}/api/reports/top-customers`)
      .flush([{ username: 'cliente', ordersCount: 4, totalSpent: 800000 }]);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Productos activos (1)');
    expect(text).toContain('Camiseta');
    expect(text).toContain('cliente');
  });

  it('al CUSTOMER solo le muestra productos activos (los Top 5 son de ADMIN)', async () => {
    localStorage.clear();
    setSession('CUSTOMER', 'cliente');
    TestBed.configureTestingModule({ imports: [Reports], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(Reports);
    fixture.detectChanges();
    httpMock().expectOne(`${API}/api/reports/active-products`).flush([product()]);
    httpMock().expectNone(`${API}/api/reports/top-products`);
    httpMock().expectNone(`${API}/api/reports/top-customers`);
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Productos activos (1)');
    expect(text).not.toContain('Top 5');
  });
});

describe('Descuentos', () => {
  it('valida que el inicio sea anterior al fin', () => {
    const group = new FormGroup({
      startDate: new FormControl('2026-12-10T00:00'),
      endDate: new FormControl('2026-12-01T00:00'),
    });
    expect(dateRangeValidator(group)).toEqual({ dateRange: true });
    group.controls.endDate.setValue('2026-12-31T00:00');
    expect(dateRangeValidator(group)).toBeNull();
  });

  it('convierte fechas entre el input y la API', () => {
    expect(toInputValue('2026-12-05T10:00:00')).toBe('2026-12-05T10:00');
    expect(toInputValue(null)).toBe('');
    expect(toApiValue('2026-12-05T10:00')).toBe('2026-12-05T10:00:00');
    expect(toApiValue('2026-12-05T10:00:30')).toBe('2026-12-05T10:00:30');
  });

  it('carga y guarda la configuración', async () => {
    TestBed.configureTestingModule({ imports: [DiscountConfigPage], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(DiscountConfigPage);
    fixture.detectChanges();
    httpMock().expectOne(`${API}/api/discounts/config`).flush({
      startDate: '2026-12-01T00:00:00',
      endDate: '2026-12-31T23:59:00',
      active: true,
      frequentCustomerMinOrders: 4,
      currentlyActive: true,
    });
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('Dentro del rango');
    expect((el.querySelector('#startDate') as HTMLInputElement).value).toBe('2026-12-01T00:00');
    fixture.componentInstance.save();
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/discounts/config` });
    expect(req.request.body).toEqual({
      startDate: '2026-12-01T00:00:00',
      endDate: '2026-12-31T23:59:00',
      active: true,
      frequentCustomerMinOrders: 4,
    });
    req.flush({});
  });
});

describe('AuditList', () => {
  it('lista y filtra la auditoría', async () => {
    TestBed.configureTestingModule({ imports: [AuditList], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(AuditList);
    fixture.detectChanges();
    httpMock()
      .expectOne((r) => r.url === `${API}/api/audit`)
      .flush([
        {
          id: 1,
          entity: 'PRODUCT',
          entityId: 1,
          action: 'CREATE',
          username: 'admin',
          details: 'x',
          timestamp: '2026-12-05T10:00:00',
        },
      ]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.textContent).toContain('CREATE');
    const select = el.querySelector('#a-entity') as HTMLSelectElement;
    select.value = 'ORDER';
    select.dispatchEvent(new Event('change'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    const req = httpMock().expectOne((r) => r.url === `${API}/api/audit`);
    expect(req.request.params.get('entity')).toBe('ORDER');
    req.flush([]);
  });
});
