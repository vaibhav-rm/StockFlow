import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_BASE_URL } from './api.config';
import { StockIssue, StockIssuePayload } from './models';

@Injectable({ providedIn: 'root' })
export class IssueService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_BASE_URL}/stock-issues`;

  list(search?: string): Observable<StockIssue[]> {
    const params = search ? new HttpParams().set('search', search) : undefined;
    return this.http.get<StockIssue[]>(this.base, { params });
  }

  get(id: number): Observable<StockIssue> {
    return this.http.get<StockIssue>(`${this.base}/${id}`);
  }

  create(payload: StockIssuePayload): Observable<StockIssue> {
    return this.http.post<StockIssue>(this.base, payload);
  }

  update(id: number, payload: StockIssuePayload): Observable<StockIssue> {
    return this.http.put<StockIssue>(`${this.base}/${id}`, payload);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
