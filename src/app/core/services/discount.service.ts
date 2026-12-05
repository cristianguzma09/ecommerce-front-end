import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DiscountConfig } from '../models';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class DiscountService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/api/discounts/config`;

  getConfig(): Observable<DiscountConfig> {
    return this.http.get<DiscountConfig>(this.baseUrl);
  }

  updateConfig(config: DiscountConfig): Observable<DiscountConfig> {
    return this.http.put<DiscountConfig>(this.baseUrl, config);
  }
}
