import { CurrencyPipe, DatePipe } from '@angular/common';
import { Component, OnInit, inject, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Order } from '../../../core/models';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { OrderService } from '../../../core/services/order.service';
import { DiscountLabelPipe } from '../../../shared/discount-label.pipe';

@Component({
  selector: 'app-order-detail',
  imports: [RouterLink, CurrencyPipe, DatePipe, DiscountLabelPipe],
  template: `
    <a routerLink="/orders">← Volver a órdenes</a>
    @if (order(); as o) {
      <h1>Orden #{{ o.id }}</h1>
      <div class="card">
        <p><strong>Cliente:</strong> {{ o.customerUsername }}</p>
        <p><strong>Fecha:</strong> {{ o.createdAt | date: 'medium' }}</p>
        <p><strong>Estado:</strong> {{ o.status === 'CANCELLED' ? 'Cancelada' : 'Creada' }}</p>
        <p><strong>Tipo:</strong> {{ o.randomOrder ? 'Pedido aleatorio' : 'Pedido normal' }}</p>
      </div>
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio unitario</th>
            <th>Total línea</th>
          </tr>
        </thead>
        <tbody>
          @for (item of o.items; track item.productId) {
            <tr>
              <td>{{ item.productName }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ item.unitPrice | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
              <td>{{ item.lineTotal | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
            </tr>
          }
        </tbody>
      </table>
      <div class="card summary">
        <p>Subtotal: {{ o.subtotal | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</p>
        <p>
          Descuento ({{ o.discountPercent }}%): −{{
            o.discountAmount | currency: 'COP' : 'symbol-narrow' : '1.0-2'
          }}
        </p>
        @if (o.appliedDiscounts.length > 0) {
          <ul class="discounts">
            @for (d of o.appliedDiscounts; track d) {
              <li>{{ d | discountLabel }}</li>
            }
          </ul>
        } @else {
          <p class="muted">Sin descuentos (fuera del rango de fechas configurado).</p>
        }
        <p class="total">Total: {{ o.total | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</p>
      </div>
    } @else {
      <p>Cargando…</p>
    }
  `,
})
export class OrderDetail implements OnInit {
  readonly id = input.required<string>();

  private readonly orderService = inject(OrderService);
  private readonly notify = inject(NotificationService);
  protected readonly order = signal<Order | null>(null);

  ngOnInit(): void {
    this.orderService.getById(Number(this.id())).subscribe({
      next: (order) => this.order.set(order),
      error: (err: unknown) => this.notify.error(errorMessage(err, 'Orden no encontrada')),
    });
  }
}
