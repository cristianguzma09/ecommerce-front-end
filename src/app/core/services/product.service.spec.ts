import { TestBed } from '@angular/core/testing';
import { API, httpMock, product, provideTestHttp } from '../../../testing/test-helpers';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({ providers: provideTestHttp() });
    service = TestBed.inject(ProductService);
  });

  afterEach(() => httpMock().verify());

  it('busca por varios criterios omitiendo los vacíos', () => {
    service
      .search({ name: 'cami', category: '', minPrice: 10, maxPrice: null, active: true })
      .subscribe();
    const req = httpMock().expectOne((r) => r.url === `${API}/api/products`);
    expect(req.request.params.get('name')).toBe('cami');
    expect(req.request.params.get('minPrice')).toBe('10');
    expect(req.request.params.get('active')).toBe('true');
    expect(req.request.params.has('category')).toBe(false);
    expect(req.request.params.has('maxPrice')).toBe(false);
    req.flush([product()]);
  });

  it('busca sin criterios', () => {
    let result: unknown;
    service.search().subscribe((r) => (result = r));
    httpMock().expectOne(`${API}/api/products`).flush([product()]);
    expect(result).toEqual([product()]);
  });

  it('realiza el CRUD', () => {
    const body = { name: 'A', description: '', category: 'C', price: 1, active: true };
    service.getById(1).subscribe();
    httpMock()
      .expectOne({ method: 'GET', url: `${API}/api/products/1` })
      .flush(product());
    service.create(body).subscribe();
    httpMock()
      .expectOne({ method: 'POST', url: `${API}/api/products` })
      .flush(product());
    service.update(1, body).subscribe();
    httpMock()
      .expectOne({ method: 'PUT', url: `${API}/api/products/1` })
      .flush(product());
    service.delete(1).subscribe();
    httpMock()
      .expectOne({ method: 'DELETE', url: `${API}/api/products/1` })
      .flush(null);
  });
});
