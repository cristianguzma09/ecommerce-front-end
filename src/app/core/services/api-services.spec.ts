import { TestBed } from '@angular/core/testing';
import { API, httpMock, order, provideTestHttp } from '../../../testing/test-helpers';
import { AuditService } from './audit.service';
import { DiscountService } from './discount.service';
import { InventoryService } from './inventory.service';
import { OrderService } from './order.service';
import { ReportService } from './report.service';
import { UserService } from './user.service';

describe('Servicios de API', () => {
  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: provideTestHttp() });
  });

  afterEach(() => httpMock().verify());

  it('InventoryService consulta y actualiza cantidades', () => {
    const s = TestBed.inject(InventoryService);
    s.getAll().subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/inventory` })
      .flush([]);
    s.getByProduct(4).subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/inventory/4` })
      .flush({});
    s.updateQuantity(4, 20).subscribe();
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/inventory/4` });
    expect(req.request.body).toEqual({ quantity: 20 });
    req.flush({});
  });

  it('OrderService crea, cancela y genera pedidos aleatorios', () => {
    const s = TestBed.inject(OrderService);
    s.getAll().subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/orders` })
      .flush([]);
    s.getById(10).subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/orders/10` })
      .flush(order());
    s.create({ items: [{ productId: 1, quantity: 2 }] }).subscribe();
    const create = httpMock().expectOne({ method: 'POST', url: `${API}/api/orders` });
    expect(create.request.body.items[0]).toEqual({ productId: 1, quantity: 2 });
    create.flush(order());
    s.createRandom().subscribe();
    httpMock()
      .expectOne({ method: 'POST', url: `${API}/api/orders/random` })
      .flush(order({ randomOrder: true }));
    s.cancel(10).subscribe();
    httpMock()
      .expectOne({ method: 'PATCH', url: `${API}/api/orders/10/cancel` })
      .flush(order({ status: 'CANCELLED' }));
  });

  it('UserService gestiona usuarios', () => {
    const s = TestBed.inject(UserService);
    const body = {
      username: 'u',
      email: 'u@x.com',
      fullName: 'U',
      role: 'CUSTOMER' as const,
      active: true,
    };
    s.getAll().subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/users` })
      .flush([]);
    s.getById(2).subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/users/2` })
      .flush({});
    s.create({ ...body, password: '123456' }).subscribe();
    httpMock()
      .expectOne({ method: 'POST', url: `${API}/api/users` })
      .flush({});
    s.update(2, body).subscribe();
    httpMock()
      .expectOne({ method: 'PUT', url: `${API}/api/users/2` })
      .flush({});
    s.delete(2).subscribe();
    httpMock()
      .expectOne({ method: 'DELETE', url: `${API}/api/users/2` })
      .flush(null);
  });

  it('ReportService consulta los tres reportes', () => {
    const s = TestBed.inject(ReportService);
    s.activeProducts().subscribe();
    s.topProducts().subscribe();
    s.topCustomers().subscribe();
    httpMock().expectOne(`${API}/api/reports/active-products`).flush([]);
    httpMock().expectOne(`${API}/api/reports/top-products`).flush([]);
    httpMock().expectOne(`${API}/api/reports/top-customers`).flush([]);
  });

  it('AuditService filtra por entidad y usuario', () => {
    const s = TestBed.inject(AuditService);
    s.search({ entity: 'ORDER', username: '' }).subscribe();
    const req = httpMock().expectOne((r) => r.url === `${API}/api/audit`);
    expect(req.request.params.get('entity')).toBe('ORDER');
    expect(req.request.params.has('username')).toBe(false);
    req.flush([]);
    s.search({ username: 'admin' }).subscribe();
    const req2 = httpMock().expectOne((r) => r.url === `${API}/api/audit`);
    expect(req2.request.params.get('username')).toBe('admin');
    req2.flush([]);
  });

  it('DiscountService lee y guarda la configuración', () => {
    const s = TestBed.inject(DiscountService);
    const config = {
      startDate: '2026-12-01T00:00:00',
      endDate: '2026-12-31T23:59:00',
      active: true,
    };
    s.getConfig().subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/discounts/config` })
      .flush(config);
    s.updateConfig(config).subscribe();
    const req = httpMock().expectOne({ method: 'PUT', url: `${API}/api/discounts/config` });
    expect(req.request.body).toEqual(config);
    req.flush(config);
  });
});
