import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { InventoryItem } from '../models';
import { API_BASE_URL } from './api-config';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${inject(API_BASE_URL)}/api/inventory`;

  getAll(): Observable<InventoryItem[]> {
    return this.http.get<InventoryItem[]>(this.baseUrl);
  }

  getByProduct(productId: number): Observable<InventoryItem> {
    return this.http.get<InventoryItem>(`${this.baseUrl}/${productId}`);
  }

  updateQuantity(productId: number, quantity: number): Observable<InventoryItem> {
    return this.http.put<InventoryItem>(`${this.baseUrl}/${productId}`, { quantity });
  }
}
