import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { User } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { errorMessage } from '../../../core/services/error-message';
import { NotificationService } from '../../../core/services/notification.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-user-list',
  imports: [RouterLink, DatePipe],
  template: `
    <div class="page-header">
      <h1>Usuarios</h1>
      <a routerLink="/users/new" class="btn">Nuevo usuario</a>
    </div>
    <table class="table">
      <thead>
        <tr>
          <th>Usuario</th>
          <th>Nombre</th>
          <th>Correo</th>
          <th>Rol</th>
          <th>Estado</th>
          <th>Creado</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        @for (u of users(); track u.id) {
          <tr>
            <td>{{ u.username }}</td>
            <td>{{ u.fullName }}</td>
            <td>{{ u.email }}</td>
            <td>
              <span class="badge">{{ u.role }}</span>
            </td>
            <td>{{ u.active ? 'Activo' : 'Inactivo' }}</td>
            <td>{{ u.createdAt | date: 'short' }}</td>
            <td class="actions">
              <a [routerLink]="['/users', u.id, 'edit']" class="btn btn-small">Editar</a>
              @if (u.username !== auth.username()) {
                <button type="button" class="btn btn-small btn-danger" (click)="remove(u)">
                  Eliminar
                </button>
              }
            </td>
          </tr>
        } @empty {
          <tr>
            <td colspan="7" class="empty">No hay usuarios.</td>
          </tr>
        }
      </tbody>
    </table>
  `,
})
export class UserList implements OnInit {
  private readonly userService = inject(UserService);
  private readonly notify = inject(NotificationService);
  protected readonly auth = inject(AuthService);
  protected readonly users = signal<User[]>([]);

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.userService.getAll().subscribe({
      next: (users) => this.users.set(users),
      error: (err: unknown) =>
        this.notify.error(errorMessage(err, 'No fue posible cargar los usuarios')),
    });
  }

  remove(user: User): void {
    if (!confirm(`¿Eliminar el usuario "${user.username}"?`)) {
      return;
    }
    this.userService.delete(user.id).subscribe({
      next: () => {
        this.users.update((list) => list.filter((u) => u.id !== user.id));
        this.notify.success('Usuario eliminado');
      },
      error: (err: unknown) => this.notify.error(errorMessage(err)),
    });
  }
}
