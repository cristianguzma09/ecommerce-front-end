import { ComponentRef } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import {
  API,
  httpMock,
  order,
  product,
  provideTestHttp,
  setSession,
} from '../../../testing/test-helpers';
import { OrderCreate } from './order-create/order-create';
import { OrderDetail } from './order-detail/order-detail';
import { OrderList } from './order-list/order-list';

describe('OrderCreate', () => {
  let navigate: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    localStorage.clear();
    setSession('CUSTOMER', 'cliente');
    TestBed.configureTestingModule({ imports: [OrderCreate], providers: provideTestHttp() });
    navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);
  });

  async function create() {
    const fixture = TestBed.createComponent(OrderCreate);
    fixture.detectChanges();
    const req = httpMock().expectOne((r) => r.url === `${API}/api/products`);
    expect(req.request.params.get('active')).toBe('true');
    req.flush([product(), product({ id: 2, name: 'Gorra', price: 30000 })]);
    await fixture.whenStable();
    return fixture;
  }

  it('agrega productos al carrito y calcula el subtotal', async () => {
    const fixture = await create();
    const c = fixture.componentInstance;
    c.add(product());
    c.add(product());
    c.add(product({ id: 2, name: 'Gorra', price: 30000 }));
    expect(c.cart().length).toBe(2);
    expect(c.cart()[0].quantity).toBe(2);
    expect(c.subtotal()).toBe(130000);
    c.setQuantity(2, '3');
    expect(c.subtotal()).toBe(190000);
    c.setQuantity(2, '-4');
    expect(c.cart()[1].quantity).toBe(1);
    c.remove(1);
    expect(c.subtotal()).toBe(30000);
  });

  it('registra la orden con los ítems del carrito', async () => {
    const fixture = await create();
    const c = fixture.componentInstance;
    c.add(product());
    c.setQuantity(1, 4);
    c.submit();
    const req = httpMock().expectOne({ method: 'POST', url: `${API}/api/orders` });
    expect(req.request.body).toEqual({ items: [{ productId: 1, quantity: 4 }] });
    req.flush(order({ id: 33 }));
    expect(navigate).toHaveBeenCalledWith(['/orders', 33]);
  });

  it('no registra una orden vacía', async () => {
    const fixture = await create();
    fixture.componentInstance.submit();
    httpMock().expectNone(`${API}/api/orders`);
  });

  it('genera un pedido aleatorio', async () => {
    const fixture = await create();
    fixture.componentInstance.random();
    httpMock()
      .expectOne({ method: 'POST', url: `${API}/api/orders/random` })
      .flush(order({ id: 40, randomOrder: true, discountPercent: 50 }));
    expect(navigate).toHaveBeenCalledWith(['/orders', 40]);
  });
});

describe('OrderList', () => {
  beforeEach(() => localStorage.clear());

  it('muestra las órdenes y permite cancelar', async () => {
    setSession('ADMIN');
    TestBed.configureTestingModule({ imports: [OrderList], providers: provideTestHttp() });
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    const fixture = TestBed.createComponent(OrderList);
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/orders`)
      .flush([order(), order({ id: 11, status: 'CANCELLED', randomOrder: true })]);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    expect(el.querySelectorAll('tbody tr').length).toBe(2);
    expect(el.textContent).toContain('Aleatoria');
    expect(el.textContent).toContain('cliente');
    expect(el.querySelectorAll('.btn-danger').length).toBe(1);

    el.querySelector<HTMLButtonElement>('.btn-danger')!.click();
    httpMock()
      .expectOne({ method: 'PATCH', url: `${API}/api/orders/10/cancel` })
      .flush(order({ status: 'CANCELLED' }));
    await fixture.whenStable();
    expect(el.querySelectorAll('.btn-danger').length).toBe(0);
  });
});

describe('OrderDetail', () => {
  beforeEach(() => localStorage.clear());

  it('muestra el detalle y los descuentos aplicados', async () => {
    setSession('CUSTOMER', 'cliente');
    TestBed.configureTestingModule({ imports: [OrderDetail], providers: provideTestHttp() });
    const fixture = TestBed.createComponent(OrderDetail);
    (fixture.componentRef as ComponentRef<OrderDetail>).setInput('id', '10');
    fixture.detectChanges();
    httpMock()
      .expectOne(`${API}/api/orders/10`)
      .flush(
        order({
          randomOrder: true,
          discountPercent: 55,
          appliedDiscounts: ['RANDOM_ORDER_50', 'FREQUENT_CUSTOMER_5'],
        }),
      );
    await fixture.whenStable();
    const text = (fixture.nativeElement as HTMLElement).textContent!;
    expect(text).toContain('Orden #10');
    expect(text).toContain('Pedido aleatorio (50%)');
    expect(text).toContain('Cliente frecuente (+5%)');
    expect(text).toContain('Descuento (55%)');
  });
});
