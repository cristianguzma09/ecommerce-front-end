import { CurrencyPipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { Product, TopCustomer, TopProduct } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { errorMessage } from '../../core/services/error-message';
import { NotificationService } from '../../core/services/notification.service';
import { ReportService } from '../../core/services/report.service';

@Component({
  selector: 'app-reports',
  imports: [CurrencyPipe],
  template: `
    <h1>Reportes</h1>
    @if (auth.isAdmin()) {
      <div class="grid-2">
        <section class="card">
          <h2>Top 5 productos más vendidos</h2>
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Producto</th>
                <th>Unidades</th>
                <th>Ventas</th>
              </tr>
            </thead>
            <tbody>
              @for (p of topProducts(); track p.productId; let i = $index) {
                <tr>
                  <td>{{ i + 1 }}</td>
                  <td>{{ p.productName }}</td>
                  <td>
                    {{ p.totalQuantity }}
                    <div
                      class="bar"
                      [style.width.%]="(p.totalQuantity / maxQuantity()) * 100"
                    ></div>
                  </td>
                  <td>{{ p.totalSales | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="empty">Sin ventas registradas.</td>
                </tr>
              }
            </tbody>
          </table>
        </section>

        <section class="card">
          <h2>Top 5 clientes frecuentes</h2>
          <table class="table">
            <thead>
              <tr>
                <th>#</th>
                <th>Cliente</th>
                <th>Órdenes</th>
                <th>Total comprado</th>
              </tr>
            </thead>
            <tbody>
              @for (c of topCustomers(); track c.username; let i = $index) {
                <tr>
                  <td>{{ i + 1 }}</td>
                  <td>{{ c.username }}</td>
                  <td>{{ c.ordersCount }}</td>
                  <td>{{ c.totalSpent | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="empty">Sin clientes con órdenes.</td>
                </tr>
              }
            </tbody>
          </table>
        </section>
      </div>
    }

    <section class="card">
      <h2>Productos activos ({{ activeProducts().length }})</h2>
      <table class="table">
        <thead>
          <tr>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
          </tr>
        </thead>
        <tbody>
          @for (p of activeProducts(); track p.id) {
            <tr>
              <td>{{ p.name }}</td>
              <td>{{ p.category }}</td>
              <td>{{ p.price | currency: 'COP' : 'symbol-narrow' : '1.0-2' }}</td>
            </tr>
          } @empty {
            <tr>
              <td colspan="3" class="empty">No hay productos activos.</td>
            </tr>
          }
        </tbody>
      </table>
    </section>
  `,
})
export class Reports implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly notify = inject(NotificationService);
  protected readonly auth = inject(AuthService);

  protected readonly activeProducts = signal<Product[]>([]);
  protected readonly topProducts = signal<TopProduct[]>([]);
  protected readonly topCustomers = signal<TopCustomer[]>([]);

  protected maxQuantity(): number {
    return Math.max(1, ...this.topProducts().map((p) => p.totalQuantity));
  }

  ngOnInit(): void {
    const onError = (err: unknown) =>
      this.notify.error(errorMessage(err, 'No fue posible cargar el reporte'));
    this.reportService
      .activeProducts()
      .subscribe({ next: (v) => this.activeProducts.set(v), error: onError });
    if (!this.auth.isAdmin()) {
      // Los reportes Top 5 son exclusivos del rol ADMIN en el backend.
      return;
    }
    this.reportService
      .topProducts()
      .subscribe({ next: (v) => this.topProducts.set(v), error: onError });
    this.reportService
      .topCustomers()
      .subscribe({ next: (v) => this.topCustomers.set(v), error: onError });
  }
}
