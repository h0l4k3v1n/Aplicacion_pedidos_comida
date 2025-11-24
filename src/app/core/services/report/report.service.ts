import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../auth/auth.service';

@Injectable({
  providedIn: 'root'
})
export class ReportService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private _authService: AuthService) { }

  getSalesReport(params: {
    startDate?: string,
    endDate?: string,
    groupBy?: string,
    productId?: number,
    categoryId?: number
  }): Observable<any> {
    let headers = new HttpHeaders({'Content-Type': 'application/json'});
    let httpParams = new HttpParams();
    const token = this._authService.getToken();
    headers = headers.set('Authorization', `Bearer ${token}`);

    if (params.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params.groupBy) httpParams = httpParams.set('groupBy', params.groupBy);
    if (params.productId) httpParams = httpParams.set('productId', params.productId.toString());
    if (params.categoryId) httpParams = httpParams.set('categoryId', params.categoryId.toString());

    return this.http.get<any>(`${this.apiUrl}/reports/sales`, { params: httpParams, headers });
  }

  getProductsReport(startDate?: string, endDate?: string): Observable<any> {
    let httpParams = new HttpParams();
    if (startDate) httpParams = httpParams.set('startDate', startDate);
    if (endDate) httpParams = httpParams.set('endDate', endDate);

    return this.http.get<any>(`${this.apiUrl}/reports/products`, { params: httpParams });
  }

  getCustomersReport(startDate?: string, endDate?: string): Observable<any> {
    let httpParams = new HttpParams();
    if (startDate) httpParams = httpParams.set('startDate', startDate);
    if (endDate) httpParams = httpParams.set('endDate', endDate);

    return this.http.get<any>(`${this.apiUrl}/reports/customers`, { params: httpParams });
  }

  getPaymentsReport(params: {
    startDate?: string,
    endDate?: string,
    method?: string
  }): Observable<any> {
    let httpParams = new HttpParams();
    if (params.startDate) httpParams = httpParams.set('startDate', params.startDate);
    if (params.endDate) httpParams = httpParams.set('endDate', params.endDate);
    if (params.method) httpParams = httpParams.set('method', params.method);

    return this.http.get<any>(`${this.apiUrl}/reports/payments`, { params: httpParams });
  }

  getDashboardStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reports/dashboard`);
  }

  getConfigurableReport(params: {
    periodType?: string,
    startDate?: string,
    endDate?: string,
    includeOrders?: boolean,
    includeReservations?: boolean,
    includeProducts?: boolean,
    includePayments?: boolean,
    includeCustomers?: boolean,
    groupBy?: string
  }): Observable<any> {
    let httpParams = new HttpParams();
    Object.keys(params).forEach(key => {
      const value = (params as any)[key];
      if (value !== undefined && value !== null) {
        httpParams = httpParams.set(key, value.toString());
      }
    });

    return this.http.get<any>(`${this.apiUrl}/reports/configurable`, { params: httpParams });
  }
}
