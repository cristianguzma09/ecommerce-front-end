import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../core/services/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <a routerLink="/products" class="brand">E-commerce</a>
      <nav aria-label="Principal">
        <a routerLink="/products" routerLinkActive="active">Productos</a>
        <a routerLink="/orders" routerLinkActive="active">Órdenes</a>
        <a routerLink="/reports" routerLinkActive="active">Reportes</a>
        @if (auth.isAdmin()) {
          <a routerLink="/inventory" routerLinkActive="active">Inventario</a>
          <a routerLink="/users" routerLinkActive="active">Usuarios</a>
          <a routerLink="/discounts" routerLinkActive="active">Descuentos</a>
          <a routerLink="/audit" routerLinkActive="active">Auditoría</a>
        }
      </nav>
      <div class="user">
        <span class="badge">{{ auth.session()?.role }}</span>
        <span class="username">{{ auth.username() }}</span>
        <button type="button" class="btn btn-secondary" (click)="auth.logout()">Salir</button>
      </div>
    </header>
    <main class="container">
      <router-outlet />
    </main>
  `,
})
export class Shell {
  protected readonly auth = inject(AuthService);
}
