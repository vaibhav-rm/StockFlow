import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StockTransfer, StockTransferPayload, TransferStatus } from './models';

@Injectable({ providedIn: 'root' })
export class TransferService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/stock-transfers`;

  list(search?: string): Observable<StockTransfer[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<StockTransfer[]>(this.base, { params });
  }

  get(id: number): Observable<StockTransfer> {
    return this.http.get<StockTransfer>(`${this.base}/${id}`);
  }

  create(payload: StockTransferPayload): Observable<StockTransfer> {
    return this.http.post<StockTransfer>(this.base, payload);
  }

  update(id: number, payload: StockTransferPayload): Observable<StockTransfer> {
    return this.http.put<StockTransfer>(`${this.base}/${id}`, payload);
  }

  updateStatus(id: number, status: TransferStatus): Observable<StockTransfer> {
    return this.http.patch<StockTransfer>(`${this.base}/${id}/status`, { status });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
