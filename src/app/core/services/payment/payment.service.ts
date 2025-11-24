import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Payment, PaymentRequest, PaymentResponse } from '../../models/payment.model';

@Injectable({
  providedIn: 'root'
})
export class PaymentService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  processPayment(payment: PaymentRequest): Observable<PaymentResponse> {
    return this.http.post<PaymentResponse>(`${this.apiUrl}/payments/process`, payment);
  }

  getAllPayments(): Observable<PaymentResponse> {
    return this.http.get<PaymentResponse>(`${this.apiUrl}/payments/all`);
  }

   getPaymentById(id: number): Observable<PaymentResponse> {
     return this.http.get<PaymentResponse>(`${this.apiUrl}/payments/${id}`);
   }

   getPaymentsByOrder(orderId: number): Observable<PaymentResponse> {
     return this.http.get<PaymentResponse>(`${this.apiUrl}/payments/order/${orderId}`);
   }

   updatePaymentStatus(id: number, estado: string): Observable<PaymentResponse> {
     return this.http.patch<PaymentResponse>(`${this.apiUrl}/payments/${id}/status`, { estado });
   }

   refundPayment(id: number): Observable<PaymentResponse> {
     return this.http.post<PaymentResponse>(`${this.apiUrl}/payments/${id}/refund`, {});
   }
}
