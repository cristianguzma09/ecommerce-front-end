import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Product, ProductSearchCriteria } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-list',
  imports: [ReactiveFormsModule, RouterLink, CurrencyPipe],
  template: `
    <div class="page-header">
      <h1>Productos</h1>
      @if (auth.isAdmin()) {
        <a routerLink="/products/new" class="btn">Nuevo producto</a>
      }
    </div>

    <form
      class="card filters"
      [formGroup]="filters"
      (ngSubmit)="search()"
      aria-label="Buscar productos"
    >
      <div>
        <label for="f-name">Nombre</label>
        <input id="f-name" formControlName="name" placeholder="Ej. camiseta" />
      </div>
      <div>
        <label for="f-category">Categoría</label>
        <input id="f-category" formControlName="category" />
      </div>
      <div>
        <label for="f-min">Precio mínimo</label>
        <input id="f-min" type="number" min="0" formControlName="minPrice" />
      </div>
      <div>
        <label for="f-max">Precio máximo</label>
        <input id="f-max" type="number" min="0" formControlName="maxPrice" />
      </div>
      <div>
        <label for="f-active">Estado</label>
        <select id="f-active" formControlName="active">
          <option value="">Todos</option>
          <option value="true">Activos</option>
          <option value="false">Inactivos</option>
        </select>
      </div>
      <div class="filter-actions">
        <button type="submit" class="btn">Buscar</button>
        <button type="button" class="btn btn-secondary" (click)="clear()">Limpiar</button>
      </div>
    </form>

    @if (loading()) {
      <p>Cargando…</p>
    } @else if (products().length === 0) {
      <p class="empty">No se encontraron productos.</p>
    } @else {
      <table class="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Estado</th>
            @if (auth.isAdmin()) {
              <th>Acciones</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (p of products(); track p.id) {
            <tr>
              <td>
                <strong>{{ p.name }}</strong>
                <div class="muted">{{ p.description }}</div>
              </td>
              <td>{{ p.category }}</td>
              <td>{{ p.price | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
              <td>
                <span class="badge" [class.badge-off]="!p.active">{{
                  p.active ? 'Activo' : 'Inactivo'
                }}</span>
              </td>
              @if (auth.isAdmin()) {
                <td class="actions">
                  <a [routerLink]="['/products', p.id, 'edit']" class="btn btn-small">Editar</a>
                  @if (p.active) {
                    <button type="button" class="btn btn-small btn-danger" (click)="deactivate(p)">
                      Desactivar
                    </button>
                  }
                </td>
              }
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class ProductList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly notify = inject(NotificationService);
  protected readonly auth = inject(AuthService);

  protected readonly products = signal<Product[]>([]);
  protected readonly loading = signal(false);

  protected readonly filters = this.fb.group({
    name: [''],
    category: [''],
    minPrice: [null as number | null],
    maxPrice: [null as number | null],
    active: [''],
  });

  ngOnInit(): void {
    this.search();
  }

  search(): void {
    const v = this.filters.getRawValue();
    const criteria: ProductSearchCriteria = {
      name: v.name?.trim() || null,
      category: v.category?.trim() || null,
      minPrice: v.minPrice,
      maxPrice: v.maxPrice,
      active: v.active === '' || v.active === null ? null : v.active === 'true',
    };
    this.loading.set(true);
    this.productService.search(criteria).subscribe({
      next: (products) => {
        this.products.set(products);
        this.loading.set(false);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.notify.error(errorMessage(err, 'No fue posible cargar los productos'));
      },
    });
  }

  clear(): void {
    this.filters.reset({ name: '', category: '', minPrice: null, maxPrice: null, active: '' });
    this.search();
  }

  deactivate(product: Product): void {
    if (!confirm(`¿Desactivar el producto "${product.name}"?`)) {
      return;
    }
    this.productService.delete(product.id).subscribe({
      next: () => {
        this.notify.success('Producto desactivado');
        this.search();
      },
      error: (err: unknown) => this.notify.error(errorMessage(err)),
    });
  }
}
