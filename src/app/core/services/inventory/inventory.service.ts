import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class InventoryService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getAllInventory(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/inventory`);
  }

  getInventoryReport(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/inventory/report`);
  }

  getLowStockProducts(threshold: number = 10): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/inventory/low-stock?threshold=${threshold}`);
  }

  getProductMovements(productId: number, startDate?: string, endDate?: string): Observable<any> {
    let url = `${this.apiUrl}/inventory/movements/${productId}`;
    const params: string[] = [];
    if (startDate) params.push(`startDate=${startDate}`);
    if (endDate) params.push(`endDate=${endDate}`);
    if (params.length > 0) url += `?${params.join('&')}`;
    return this.http.get<any>(url);
  }

  registerEntry(productId: number, quantity: number, reason: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/inventory/entry`, {
      producto_id: productId,
      cantidad: quantity,
      motivo: reason
    });
  }

  registerExit(productId: number, quantity: number, reason: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/inventory/exit`, {
      producto_id: productId,
      cantidad: quantity,
      motivo: reason
    });
  }

  adjustInventory(productId: number, newStock: number, reason: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/inventory/adjust`, {
      producto_id: productId,
      stock_nuevo: newStock,
      motivo: reason
    });
  }
}
