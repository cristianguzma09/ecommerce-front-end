import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-register',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="auth-card card">
      <h1>Crear cuenta</h1>
      <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
        <label for="fullName">Nombre completo</label>
        <input id="fullName" formControlName="fullName" />

        <label for="email">Correo</label>
        <input id="email" type="email" formControlName="email" />
        @if (form.controls.email.touched && form.controls.email.invalid) {
          <small class="error">Ingresa un correo válido</small>
        }

        <label for="username">Usuario</label>
        <input id="username" formControlName="username" autocomplete="username" />

        <label for="password">Contraseña (mínimo 6 caracteres)</label>
        <input
          id="password"
          type="password"
          formControlName="password"
          autocomplete="new-password"
        />
        @if (form.controls.password.touched && form.controls.password.invalid) {
          <small class="error">La contraseña debe tener al menos 6 caracteres</small>
        }

        @if (error()) {
          <p class="alert" role="alert">{{ error() }}</p>
        }
        <button type="submit" class="btn" [disabled]="loading()">Registrarme</button>
      </form>
      <p>¿Ya tienes cuenta? <a routerLink="/login">Inicia sesión</a></p>
    </section>
  `,
})
export class Register {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly notify = inject(NotificationService);

  protected readonly loading = signal(false);
  protected readonly error = signal<string | null>(null);

  protected readonly form = this.fb.nonNullable.group({
    fullName: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    username: ['', [Validators.required, Validators.minLength(3)]],
    password: ['', [Validators.required, Validators.minLength(6)]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    this.auth.register(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.notify.success('Cuenta creada. Ya puedes iniciar sesión.');
        void this.router.navigate(['/login']);
      },
      error: (err: unknown) => {
        this.loading.set(false);
        this.error.set(errorMessage(err, 'No fue posible crear la cuenta'));
      },
    });
  }
}
