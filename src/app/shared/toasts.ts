import { Component, inject } from '@angular/core';
import { NotificationService } from '../core/services/notification.service';

@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (n of notifications.notifications(); track n.id) {
        <div class="toast" [class]="'toast toast-' + n.type" role="status">
          <span>{{ n.message }}</span>
          <button
            type="button"
            class="link"
            aria-label="Cerrar"
            (click)="notifications.dismiss(n.id)"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
})
export class Toasts {
  protected readonly notifications = inject(NotificationService);
}
