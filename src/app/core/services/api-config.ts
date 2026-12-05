import { InjectionToken } from '@angular/core';
import { environment } from '../../../environments/environment';

/** URL base del API Gateway. Se puede sobreescribir en los providers (p. ej. en tests). */
export const API_BASE_URL = new InjectionToken<string>('API_BASE_URL', {
  providedIn: 'root',
  factory: () => environment.apiUrl,
});
