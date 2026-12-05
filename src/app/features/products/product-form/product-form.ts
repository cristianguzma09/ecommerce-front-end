import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ProductRequest } from '../../../core/models';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { ProductService } from '../../../core/services/product.service';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1>{{ isEdit() ? 'Editar producto' : 'Nuevo producto' }}</h1>
    <form class="card form" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <label for="name">Nombre</label>
      <input id="name" formControlName="name" />
      @if (form.controls.name.touched && form.controls.name.invalid) {
        <small class="error">El nombre es obligatorio</small>
      }

      <label for="description">Descripción</label>
      <textarea id="description" formControlName="description" rows="3"></textarea>

      <label for="category">Categoría</label>
      <input id="category" formControlName="category" />
      @if (form.controls.category.touched && form.controls.category.invalid) {
        <small class="error">La categoría es obligatoria</small>
      }

      <label for="price">Precio</label>
      <input id="price" type="number" min="0" step="0.01" formControlName="price" />
      @if (form.controls.price.touched && form.controls.price.invalid) {
        <small class="error">El precio debe ser mayor a 0</small>
      }

      @if (!isEdit()) {
        <label for="initialStock">Stock inicial</label>
        <input id="initialStock" type="number" min="0" formControlName="initialStock" />
      }

      <label class="checkbox"><input type="checkbox" formControlName="active" /> Activo</label>

      <div class="form-actions">
        <button type="submit" class="btn" [disabled]="saving()">Guardar</button>
        <a routerLink="/products" class="btn btn-secondary">Cancelar</a>
      </div>
    </form>
  `,
})
export class ProductForm implements OnInit {
  /** Viene del parámetro de ruta :id (withComponentInputBinding). */
  readonly id = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly productService = inject(ProductService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly saving = signal(false);
  protected readonly isEdit = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    name: ['', Validators.required],
    description: [''],
    category: ['', Validators.required],
    price: [0, [Validators.required, Validators.min(0.01)]],
    initialStock: [0, [Validators.min(0)]],
    active: [true],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.isEdit.set(true);
      this.productService.getById(Number(id)).subscribe({
        next: (p) =>
          this.form.patchValue({
            name: p.name,
            description: p.description,
            category: p.category,
            price: p.price,
            active: p.active,
          }),
        error: (err: unknown) => this.notify.error(errorMessage(err, 'Producto no encontrado')),
      });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { initialStock, ...rest } = this.form.getRawValue();
    const request: ProductRequest = this.isEdit() ? rest : { ...rest, initialStock };
    const id = this.id();
    const call = id
      ? this.productService.update(Number(id), request)
      : this.productService.create(request);
    this.saving.set(true);
    call.subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(this.isEdit() ? 'Producto actualizado' : 'Producto creado');
        void this.router.navigate(['/products']);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(errorMessage(err));
      },
    });
  }
}
