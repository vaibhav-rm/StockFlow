import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StockReceipt, StockReceiptPayload } from './models';

@Injectable({ providedIn: 'root' })
export class ReceiptService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/stock-receipts`;

  list(search?: string): Observable<StockReceipt[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<StockReceipt[]>(this.base, { params });
  }

  get(id: number): Observable<StockReceipt> {
    return this.http.get<StockReceipt>(`${this.base}/${id}`);
  }

  create(payload: StockReceiptPayload): Observable<StockReceipt> {
    return this.http.post<StockReceipt>(this.base, payload);
  }

  update(id: number, payload: StockReceiptPayload): Observable<StockReceipt> {
    return this.http.put<StockReceipt>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
