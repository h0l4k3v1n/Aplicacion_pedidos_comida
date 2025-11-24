import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AuthService } from '../../services/auth/auth.service';

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private _authService: AuthService) {}

  getAllUsers(): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.get<any>(`${this.apiUrl}/users`, { headers });
  }

  addUser(user: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.post<any>(`${this.apiUrl}/users`, user, { headers });
  }

   sendToEmailPassword(email: string): Observable<any> {
     const headers = new HttpHeaders({ 'Content-Type': 'application/json' });
     const body = { email };
     return this.http.post<any>(`${this.apiUrl}/user/forgotPassword`, body, {
       headers,
     });
  }

   findUserByEmail(email: string): Observable<any> {
    const url = `${this.apiUrl}/user/getUserByEmail?email=${email}`;
    return this.http.get<any>(url);
  }

   updateUserStatus(id: number, status: boolean): Observable<any> {
     let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
     const token = this._authService.getToken();
     headers = headers.append('Authorization', 'Bearer ' + token);
     const body = { id, status };
     return this.http.put<any>(`${this.apiUrl}/user/updateUserStatus`, body, {
       headers,
     });
   }

  updateUser(user: any): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.put<any>(`${this.apiUrl}/users/${user.id}`, {
      headers,
    });
  }

  deleteUser(id: number): Observable<any> {
    let headers = new HttpHeaders({ 'Content-Type': 'application/json' });
    const token = this._authService.getToken();
    headers = headers.append('Authorization', 'Bearer ' + token);
    return this.http.delete<any>(`${this.apiUrl}/users/${id}`, {
      headers,
    });
  }
}
