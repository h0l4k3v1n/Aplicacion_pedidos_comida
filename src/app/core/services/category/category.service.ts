import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../auth/auth.service';


@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private _authService: AuthService) { }

  getActiveCategories(params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/categories`, { params });
  }

  getAllCategories(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<any>(`${this.apiUrl}/categories/all`, { headers });
  }

  getCategoryById(id: number, incluirProductos?: boolean): Observable<any> {
    const params = incluirProductos ? { incluirProductos: 'true' } : undefined;
    return this.http.get<any>(`${this.apiUrl}/categories/${id}`, params ? { params } : {});
  }

  getCategoryProducts(id: number, params?: any): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/categories/${id}/products`, { params });
  }

  getCategoryStats(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<any>(`${this.apiUrl}/categories/stats`, { headers });
  }

  createCategory(category: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.post<any>(`${this.apiUrl}/categories`, category, { headers });
  }

  updateCategory(id: number, category: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.put<any>(`${this.apiUrl}/categories/${id}`, category, { headers });
  }

  deleteCategory(id: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.delete<any>(`${this.apiUrl}/categories/${id}`, { headers });
  }
}
