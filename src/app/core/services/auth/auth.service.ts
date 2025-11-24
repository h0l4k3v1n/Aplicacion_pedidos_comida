import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // URL de la API
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  login(email: string, password: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email, password };
    return this.http.post<any>(`${this.apiUrl}/auth/login`, body, { headers });
  }

  /**
   * Método para registrar un nuevo usuario
   * @param registerData Datos del usuario a registrar
   * @returns Observable con la respuesta del servidor
   */
  register(registerData: {
    cedula: string;
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    phone?: string;
    birthDate?: string;
  }): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    return this.http.post<any>(`${this.apiUrl}/auth/register`, registerData, { headers });
  }

  saveToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  removeToken(): void {
    localStorage.removeItem('authToken');
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  saveUser(user: string): void{
    localStorage.setItem('currentUser', user);
  }

  removeUser(): void{
    localStorage.removeItem('currentUser');
  }

  getUser(): Observable<any> {
    const user = localStorage.getItem('currentUser');
    return of(user);
  }

  logout(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.post<any>(`${this.apiUrl}/auth/logout`,  {}, { headers });
  }

  isLoggedIn() {
    return !!localStorage.getItem('token');
  }
  SendPasswordResetEmail(email: string): Observable<any> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const body = { email };
    return this.http.post<any>(`${this.apiUrl}/auth/recovery`, body, { headers });
  }
}
