import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { EnvironmentProviders, Provider } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from '../app/core/interceptors/auth.interceptor';
import { Order, Product } from '../app/core/models';
import { API_BASE_URL } from '../app/core/services/api-config';

export const API = 'http://api.test';

export function provideTestHttp(): (Provider | EnvironmentProviders)[] {
  return [
    provideRouter([]),
    provideHttpClient(withInterceptors([authInterceptor])),
    provideHttpClientTesting(),
    { provide: API_BASE_URL, useValue: API },
  ];
}

export function httpMock(): HttpTestingController {
  return TestBed.inject(HttpTestingController);
}

export function setSession(role: 'ADMIN' | 'CUSTOMER' = 'ADMIN', username = 'admin'): void {
  localStorage.setItem('ecommerce.session', JSON.stringify({ token: 'jwt-token', username, role }));
}

export function product(overrides: Partial<Product> = {}): Product {
  return {
    id: 1,
    name: 'Camiseta',
    description: 'Algodón',
    category: 'Ropa',
    price: 50000,
    active: true,
    ...overrides,
  };
}

export function order(overrides: Partial<Order> = {}): Order {
  return {
    id: 10,
    customerUsername: 'cliente',
    status: 'CREATED',
    randomOrder: false,
    subtotal: 100000,
    discountPercent: 10,
    discountAmount: 10000,
    total: 90000,
    createdAt: '2026-12-05T10:00:00',
    items: [
      { productId: 1, productName: 'Camiseta', quantity: 2, unitPrice: 50000, lineTotal: 100000 },
    ],
    appliedDiscounts: ['TIME_RANGE_10'],
    ...overrides,
  };
}
