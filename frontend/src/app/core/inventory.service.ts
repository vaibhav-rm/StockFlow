import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { DashboardSummary, LowStock, StockBalance } from './models';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private readonly http = inject(HttpClient);
  private readonly base = API_BASE_URL;

  balances(warehouseId?: number): Observable<StockBalance[]> {
    const params = warehouseId
      ? new HttpParams().set('warehouseId', warehouseId)
      : undefined;
    return this.http.get<StockBalance[]>(`${this.base}/inventory/balances`, { params });
  }

  lowStock(): Observable<LowStock[]> {
    return this.http.get<LowStock[]>(`${this.base}/inventory/low-stock`);
  }

  dashboard(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`);
  }
}
