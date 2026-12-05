import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { AuditLog } from '../../core/models';
import { AuditService } from '../../core/services/audit.service';
import { errorMessage } from '../../core/services/error-message';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-audit-list',
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <h1>Auditoría</h1>
    <form
      class="card filters"
      [formGroup]="filters"
      (ngSubmit)="load()"
      aria-label="Filtrar auditoría"
    >
      <div>
        <label for="a-entity">Entidad</label>
        <select id="a-entity" formControlName="entity">
          <option value="">Todas</option>
          <option value="PRODUCT">Producto</option>
          <option value="INVENTORY">Inventario</option>
          <option value="ORDER">Orden</option>
          <option value="USER">Usuario</option>
          <option value="DISCOUNT_CONFIG">Descuentos</option>
        </select>
      </div>
      <div>
        <label for="a-user">Usuario</label>
        <input id="a-user" formControlName="username" />
      </div>
      <div class="filter-actions">
        <button type="submit" class="btn">Filtrar</button>
      </div>
    </form>
    <table class="table">
      <thead>
        <tr>
          <th>Fecha</th>
          <th>Usuario</th>
          <th>Acción</th>
          <th>Entidad</th>
          <th>Id</th>
          <th>Detalle</th>
        </tr>
      </thead>
      <tbody>
        @for (log of logs(); track log.id) {
          <tr>
            <td>{{ log.timestamp | date: 'medium' }}</td>
            <td>{{ log.username }}</td>
            <td>
              <span class="badge">{{ log.action }}</span>
            </td>
            <td>{{ log.entity }}</td>
            <td>{{ log.entityId }}</td>
            <td class="muted">{{ log.details }}</td>
          </tr>
        } @empty {
          <tr>
            <td colspan="6" class="empty">Sin registros de auditoría.</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class AuditList implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly auditService = inject(AuditService);
  private readonly notify = inject(NotificationService);
  protected readonly logs = signal<AuditLog[]>([]);

  protected readonly filters = this.fb.nonNullable.group({ entity: [''], username: [''] });

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    const { entity, username } = this.filters.getRawValue();
    this.auditService.search({ entity, username: username.trim() }).subscribe({
      next: (logs) => this.logs.set(logs),
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar la auditoría')),
    });
  }
}
