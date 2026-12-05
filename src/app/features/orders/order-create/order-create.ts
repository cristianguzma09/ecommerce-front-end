import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable } from 'rxjs';
import { Order, Product } from '../../../core/models';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { ProductService } from '../../../core/services/product.service';

export interface CartLine {
  product: Product;
  quantity: number;
}

@Component({
  selector: 'app-order-create',
  imports: [CurrencyPipe],
  template: `
    <h1>Nueva orden</h1>
    <div class="card info">
      <strong>Descuentos:</strong> si la orden se registra dentro del rango de fechas configurado
      obtiene 10%; si eliges <em>pedido aleatorio</em> obtiene 50%; y si eres cliente frecuente
      recibes 5% adicional. El backend calcula el descuento final al registrar la orden.
    </div>

    <div class="grid-2">
      <section class="card">
        <h2>Productos disponibles</h2>
        <table class="table">
          <thead>
            <tr>
              <th>Producto</th>
              <th>Precio</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (p of products(); track p.id) {
              <tr>
                <td>{{ p.name }}</td>
                <td>{{ p.price | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
                <td>
                  <button type="button" class="btn btn-small" (click)="add(p)">Agregar</button>
                </td>
              </tr>
            }
          </tbody>
        </table>
      </section>

      <section class="card">
        <h2>Carrito</h2>
        @if (cart().length === 0) {
          <p class="empty">El carrito está vacío.</p>
        } @else {
          <table class="table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Subtotal</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              @for (line of cart(); track line.product.id) {
                <tr>
                  <td>{{ line.product.name }}</td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      class="qty"
                      [attr.aria-label]="'Cantidad de ' + line.product.name"
                      [value]="line.quantity"
                      (change)="setQuantity(line.product.id, $any($event.target).value)"
                    />
                  </td>
                  <td>
                    {{
                      line.product.price * line.quantity
                        | currency: 'COP' : 'symbol-narrow' : '1.0-2'
                    }}
                  </td>
                  <td>
                    <button
                      type="button"
                      class="btn btn-small btn-danger"
                      (click)="remove(line.product.id)"
                    >
                      Quitar
                    </button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
          <p class="total">
            Subtotal estimado: {{ subtotal() | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}
          </p>
        }
        <div class="form-actions">
          <button
            type="button"
            class="btn"
            [disabled]="cart().length === 0 || saving()"
            (click)="submit()"
          >
            Confirmar orden
          </button>
          <button type="button" class="btn btn-accent" [disabled]="saving()" (click)="random()">
            Pedido aleatorio (50%)
          </button>
        </div>
      </section>
    </div>
  `,
})
export class OrderCreate implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly products = signal<Product[]>([]);
  readonly cart = signal<CartLine[]>([]);
  protected readonly saving = signal(false);

  readonly subtotal = computed(() =>
    this.cart().reduce((sum, line) => sum + line.product.price * line.quantity, 0),
  );

  ngOnInit(): void {
    this.productService.search({ active: true }).subscribe({
      next: (products) => this.products.set(products),
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar los productos')),
    });
  }

  add(product: Product): void {
    this.cart.update((lines) => {
      const existing = lines.find((l) => l.product.id === product.id);
      return existing
        ? lines.map((l) => (l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l))
        : [...lines, { product, quantity: 1 }];
    });
  }

  setQuantity(productId: number, value: string | number): void {
    const quantity = Math.max(1, Math.floor(Number(value)) || 1);
    this.cart.update((lines) =>
      lines.map((l) => (l.product.id === productId ? { ...l, quantity } : l)),
    );
  }

  remove(productId: number): void {
    this.cart.update((lines) => lines.filter((l) => l.product.id !== productId));
  }

  submit(): void {
    if (this.cart().length === 0) {
      return;
    }
    const items = this.cart().map((l) => ({ productId: l.product.id, quantity: l.quantity }));
    this.handle(this.orderService.create({ items }));
  }

  random(): void {
    this.handle(this.orderService.createRandom());
  }

  private handle(call: Observable<Order>): void {
    this.saving.set(true);
    call.subscribe({
      next: (order) => {
        this.saving.set(false);
        this.notify.success(
          `Orden #${order.id} registrada. Descuento aplicado: ${order.discountPercent}%`,
        );
        void this.router.navigate(['/orders', order.id]);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(errorMessage(err, 'No fue posible registrar la orden'));
      },
    });
  }
}
