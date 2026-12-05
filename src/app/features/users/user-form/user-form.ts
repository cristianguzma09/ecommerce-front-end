import { Component, OnInit, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { Role, UserRequest } from '../../../core/models';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-form',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h1>{{ isEdit() ? 'Editar usuario' : 'Nuevo usuario' }}</h1>
    <form class="card form" [formGroup]="form" (ngSubmit)="save()" novalidate>
      <label for="username">Usuario</label>
      <input id="username" formControlName="username" />

      <label for="fullName">Nombre completo</label>
      <input id="fullName" formControlName="fullName" />

      <label for="email">Correo</label>
      <input id="email" type="email" formControlName="email" />
      @if (form.controls.email.touched && form.controls.email.invalid) {
        <small class="error">Correo inválido</small>
      }

      <label for="password">
        Contraseña {{ isEdit() ? '(déjala vacía para no cambiarla)' : '' }}
      </label>
      <input id="password" type="password" formControlName="password" autocomplete="new-password" />
      @if (form.controls.password.touched && form.controls.password.invalid) {
        <small class="error">Mínimo 6 caracteres</small>
      }

      <label for="role">Rol</label>
      <select id="role" formControlName="role">
        <option value="CUSTOMER">Cliente</option>
        <option value="ADMIN">Administrador</option>
      </select>

      <label class="checkbox"><input type="checkbox" formControlName="active" /> Activo</label>

      <div class="form-actions">
        <button type="submit" class="btn" [disabled]="saving()">Guardar</button>
        <a routerLink="/users" class="btn btn-secondary">Cancelar</a>
      </div>
    </form>
  `,
})
export class UserForm implements OnInit {
  readonly id = input<string>();

  private readonly fb = inject(FormBuilder);
  private readonly userService = inject(UserService);
  private readonly notify = inject(NotificationService);
  private readonly router = inject(Router);

  protected readonly isEdit = signal(false);
  protected readonly saving = signal(false);

  protected readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3)]],
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['CUSTOMER' as Role, Validators.required],
    active: [true],
  });

  ngOnInit(): void {
    const id = this.id();
    if (id) {
      this.isEdit.set(true);
      // En edición la contraseña es opcional.
      this.form.controls.password.setValidators([Validators.minLength(6)]);
      this.form.controls.password.updateValueAndValidity();
      this.userService.getById(Number(id)).subscribe({
        next: (u) =>
          this.form.patchValue({
            username: u.username,
            fullName: u.fullName,
            email: u.email,
            role: u.role,
            active: u.active,
          }),
        error: (err: unknown) => this.notify.error(errorMessage(err, 'Usuario no encontrado')),
      });
    }
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    const { password, ...rest } = this.form.getRawValue();
    const request: UserRequest = password ? { ...rest, password } : rest;
    const id = this.id();
    const call = id
      ? this.userService.update(Number(id), request)
      : this.userService.create(request);
    this.saving.set(true);
    call.subscribe({
      next: () => {
        this.saving.set(false);
        this.notify.success(this.isEdit() ? 'Usuario actualizado' : 'Usuario creado');
        void this.router.navigate(['/users']);
      },
      error: (err: unknown) => {
        this.saving.set(false);
        this.notify.error(errorMessage(err));
      },
    });
  }
}
