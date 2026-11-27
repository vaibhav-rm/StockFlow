import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { Item, ItemPayload } from './models';

@Injectable({ providedIn: 'root' })
export class ItemService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/items`;

  list(search?: string): Observable<Item[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<Item[]>(this.base, { params });
  }

  get(id: number): Observable<Item> {
    return this.http.get<Item>(`${this.base}/${id}`);
  }

  create(payload: ItemPayload): Observable<Item> {
    return this.http.post<Item>(this.base, payload);
  }

  update(id: number, payload: ItemPayload): Observable<Item> {
    return this.http.put<Item>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
