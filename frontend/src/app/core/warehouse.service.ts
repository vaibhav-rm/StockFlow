import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { Warehouse, WarehousePayload } from './models';

@Injectable({ providedIn: 'root' })
export class WarehouseService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/warehouses`;

  list(search?: string): Observable<Warehouse[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Warehouse[]>(this.base, { params });
  }

  get(id: number): Observable<Warehouse> {
    return this.http.get<Warehouse>(`${this.base}/${id}`);
  }

  create(payload: WarehousePayload): Observable<Warehouse> {
    return this.http.post<Warehouse>(this.base, payload);
  }

  update(id: number, payload: WarehousePayload): Observable<Warehouse> {
    return this.http.put<Warehouse>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
