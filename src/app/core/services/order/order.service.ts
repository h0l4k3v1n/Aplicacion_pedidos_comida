import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class OrderService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private authService: AuthService) {}

  getAllOrders(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<any>(`${this.apiUrl}/orders/all`, { headers });
  }

  createOrder(order: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.post<any>(`${this.apiUrl}/orders`, order, { headers });
  }

  cancelOrder(id: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.put<any>(
      `${this.apiUrl}/orders/${id}/cancel`,
      { headers }
    );
  }

  updateOrderStatus(id: number, estado: string, notas?: string): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);

    const body: any = { estado };
    if (notas) {
      body.notas = notas;
    }

    return this.http.put<any>(
      `${this.apiUrl}/orders/${id}/status`,
      body,
      { headers }
    );
  }

  getOrdersDashboard(): Observable<{ success: boolean; data: any }> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<{ success: boolean; data: any }>(
      `${this.apiUrl}/orders/dashboard`,
      { headers }
    );
  }

  getOrderById(id: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<any>(
      `${this.apiUrl}/orders/${id}`,
      { headers }
    );
  }
}
