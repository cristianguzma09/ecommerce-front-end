import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';

@Component({
  selector: 'app-order-list',
  imports: [RouterLink, CurrencyPipe, DatePipe],
  template: `
    <div class="page-header">
      <h1>{{ auth.isAdmin() ? 'Órdenes' : 'Mis órdenes' }}</h1>
      <a routerLink="/orders/new" class="btn">Nueva orden</a>
    </div>
    @if (orders().length === 0) {
      <p class="empty">No hay órdenes registradas.</p>
    } @else {
      <table class="table">
        <thead>
          <tr>
            <th>#</th>
            @if (auth.isAdmin()) {
              <th>Cliente</th>
            }
            <th>Fecha</th>
            <th>Estado</th>
            <th>Subtotal</th>
            <th>Descuento</th>
            <th>Total</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          @for (o of orders(); track o.id) {
            <tr>
              <td>
                {{ o.id }}
                @if (o.randomOrder) {
                  <span class="badge badge-info">Aleatoria</span>
                }
              </td>
              @if (auth.isAdmin()) {
                <td>{{ o.customerUsername }}</td>
              }
              <td>{{ o.createdAt | date: 'short' }}</td>
              <td>
                <span class="badge" [class.badge-off]="o.status === 'CANCELLED'">
                  {{ o.status === 'CANCELLED' ? 'Cancelada' : 'Creada' }}
                </span>
              </td>
              <td>{{ o.subtotal | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
              <td>{{ o.discountPercent }}%</td>
              <td>
                <strong>{{ o.total | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</strong>
              </td>
              <td class="actions">
                <a [routerLink]="['/orders', o.id]" class="btn btn-small">Ver</a>
                @if (o.status === 'CREATED') {
                  <button type="button" class="btn btn-small btn-danger" (click)="cancel(o)">
                    Cancelar
                  </button>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class OrderList implements OnInit {
  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  protected readonly auth = inject(AuthService);

  protected readonly orders = signal<Order[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.orderService.getAll().subscribe({
      next: (orders) => this.orders.set(orders),
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar las órdenes')),
    });
  }

  cancel(order: Order): void {
    if (!confirm(`¿Cancelar la orden #${order.id}?`)) {
      return;
    }
    this.orderService.cancel(order.id).subscribe({
      next: (updated) => {
        this.orders.update((list) => list.map((o) => (o.id === updated.id ? updated : o)));
        this.notify.success(`Orden #${order.id} cancelada`);
      },
      error: (err: unknown) => this.notify.error(errorMessage(err)),
    });
  }
}
