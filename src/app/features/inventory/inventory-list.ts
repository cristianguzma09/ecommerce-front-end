import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InventoryItem } from '../../core/models';
import { errorMessage } from '../../core/services/error-message';
import { InventoryService } from '../../core/services/inventory.service';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-inventory-list',
  imports: [FormsModule, DatePipe],
  template: `
    <h1>Inventario</h1>
    @if (items().length === 0) {
      <p class="empty">No hay registros de inventario.</p>
    } @else {
      <table class="table">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad actual</th>
            <th>Actualizado</th>
            <th>Nueva cantidad</th>
          </tr>
        </thead>
        <tbody>
          @for (item of items(); track item.productId) {
            <tr [class.low-stock]="item.quantity < 5">
              <td>{{ item.productName }}</td>
              <td>{{ item.quantity }}</td>
              <td>{{ item.updatedAt | date: 'short' }}</td>
              <td class="actions">
                <input
                  type="number"
                  min="0"
                  class="qty"
                  [attr.aria-label]="'Nueva cantidad de ' + item.productName"
                  [(ngModel)]="drafts[item.productId]"
                />
                <button type="button" class="btn btn-small" (click)="save(item)">Actualizar</button>
              </td>
            </tr>
          }
        </tbody>
      </table>
    }
  `,
})
export class InventoryList implements OnInit {
  private readonly inventoryService = inject(InventoryService);
  private readonly notify = inject(NotificationService);

  protected readonly items = signal<InventoryItem[]>([]);
  protected drafts: Record<number, number> = {};

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.inventoryService.getAll().subscribe({
      next: (items) => {
        this.items.set(items);
        this.drafts = Object.fromEntries(items.map((i) => [i.productId, i.quantity]));
      },
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar el inventario')),
    });
  }

  save(item: InventoryItem): void {
    const quantity = Number(this.drafts[item.productId]);
    if (!Number.isInteger(quantity) || quantity < 0) {
      this.notify.error('La cantidad debe ser un entero mayor o igual a 0');
      return;
    }
    this.inventoryService.updateQuantity(item.productId, quantity).subscribe({
      next: (updated) => {
        this.items.update((list) =>
          list.map((i) => (i.productId === updated.productId ? updated : i)),
        );
        this.notify.success(`Inventario de ${item.productName} actualizado`);
      },
      error: (err: unknown) => this.notify.error(errorMessage(err)),
    });
  }
}
