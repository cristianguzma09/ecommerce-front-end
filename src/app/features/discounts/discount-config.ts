import { Component, OnInit, inject, signal } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { DiscountConfig } from '../../core/models';
import { DiscountService } from '../../core/services/discount.service';
import { errorMessage } from '../../core/services/error-message';
import { NotificationService } from '../../core/services/notification.service';

/** El inicio del rango debe ser anterior al fin. */
export function dateRangeValidator(group: AbstractControl): ValidationErrors | null {
  const start = group.get('startDate')?.value as string | undefined;
  const end = group.get('endDate')?.value as string | undefined;
  if (start && end && new Date(start) >= new Date(end)) {
    return { dateRange: true };
  }
  return null;
}

/** Convierte "2026-12-05T10:00:00" a "2026-12-05T10:00" (formato de input datetime-local). */
export function toInputValue(value: string | null | undefined): string {
  return value ? value.substring(0, 16) : '';
}

/** Convierte "2026-12-05T10:00" a "2026-12-05T10:00:00" (LocalDateTime del backend). */
export function toApiValue(value: string): string {
  return value.length === 16 ? `${value}:00` : value;
}

@Component({
  selector: 'app-discount-config',
  imports: [ReactiveFormsModule],
  template: `
    <h1>Configuración de descuentos</h1>
    @if (currentlyActive() !== null) {
      <p>
        Estado actual:
        <span class="badge" [class.badge-off]="!currentlyActive()">
          {{
            currentlyActive()
              ? 'Dentro del rango: descuentos vigentes'
              : 'Fuera del rango: sin descuentos'
          }}
        </span>
      </p>
    }
    <div class="card info">
      Las órdenes registradas dentro del rango obtienen 10%. Los pedidos aleatorios obtienen 50%.
      Los clientes frecuentes (a partir de N órdenes) reciben 5% adicional. Fuera del rango no se
      aplica ningún descuento.
    </div>
    <form class="card form" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <label for="startDate">Inicio del rango</label>
      <input id="startDate" type="datetime-local" formControlName="startDate" />

      <label for="endDate">Fin del rango</label>
      <input id="endDate" type="datetime-local" formControlName="endDate" />
      @if (form.hasError('dateRange')) {
        <small class="error">La fecha de inicio debe ser anterior a la de fin</small>
      }

      <label for="minOrders">Órdenes mínimas para ser cliente frecuente</label>
      <input id="minOrders" type="number" min="1" formControlName="frequentCustomerMinOrders" />

      <label class="checkbox"
        ><input type="checkbox" formControlName="active" /> Descuentos activos</label
      >

      <div class="form-actions">
        <button type="submit" class="btn" [disabled]="saving()">Guardar</button>
      </div>
    </form>
  `,
})
export class DiscountConfigPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly discountService = inject(DiscountService);
  private readonly notify = inject(NotificationService);
  protected readonly saving = signal(false);
  protected readonly currentlyActive = signal<boolean | null>(null);

  protected readonly form = this.fb.nonNullable.group(
    {
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      frequentCustomerMinOrders: [3, [Validators.required, Validators.min(1)]],
      active: [true],
    },
    { validators: dateRangeValidator },
  );

  ngOnInit(): void {
    this.discountService.getConfig().subscribe({
      next: (c) => {
        this.currentlyActive.set(c.currentlyActive ?? null);
        this.form.patchValue({
          startDate: toInputValue(c.startDate),
          endDate: toInputValue(c.endDate),
          frequentCustomerMinOrders: c.frequentCustomerMinOrders ?? 3,
          active: c.active,
        });
      },
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar la configuración')),
    });
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const v = this.form.getRawValue();
    const config: DiscountConfig = {
      ...v,
      startDate: toApiValue(v.startDate),
      endDate: toApiValue(v.endDate),
    };
    this.saving.set(true);
    this.discountService.updateConfig(config).subscribe({
      next: (saved) => {
        this.saving.set(false);
        this.currentlyActive.set(saved?.currentlyActive ?? null);
        this.notify.success('Configuración guardada');
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(errorMessage(err));
      },
    });
  }
}
