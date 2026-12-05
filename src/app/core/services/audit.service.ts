import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { AuditLog } from '../models';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/api/audit`;

  search(
    filters: { entity?: string | null; username?: string | null } = {},
  ): Observable<AuditLog[]> {
    let params = new HttpParams();
    if (filters.entity) {
      params = params.set('entity', filters.entity);
    }
    if (filters.username) {
      params = params.set('username', filters.username);
    }
    return this.http.get<AuditLog[]>(this.baseUrl, { params });
  }
}
