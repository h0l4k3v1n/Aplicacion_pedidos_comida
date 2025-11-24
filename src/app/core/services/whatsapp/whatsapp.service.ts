import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class WhatsappService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  /**
   * Envía confirmación de reserva por WhatsApp
   * @param reservationData Datos de la reserva para enviar
   * @returns Observable con la respuesta del servidor
   */
  sendReservationConfirmation(reservationData: {
    phoneNumber: string;
    reservationNumber: string;
    date: string;
    time: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/whatsapp/send-reservation-confirmation`,
      reservationData
    );
  }

  /**
   * Envía confirmación de pedido por WhatsApp
   * @param orderData Datos del pedido para enviar
   * @returns Observable con la respuesta del servidor
   */
  sendOrderConfirmation(orderData: {
    phoneNumber: string;
    orderNumber: string;
    total: number;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/whatsapp/send-order-confirmation`,
      orderData
    );
  }

  /**
   * Envía actualización de estado de pedido por WhatsApp
   * @param statusData Datos del cambio de estado para enviar
   * @returns Observable con la respuesta del servidor
   */
  sendOrderStatusUpdate(statusData: {
    phoneNumber: string;
    orderNumber: string;
    status: string;
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/whatsapp/send-order-status`,
      statusData
    );
  }

  /**
   * Envía datos de cuentas bancarias para transferencia por WhatsApp
   * @param transferData Datos de la transferencia y cuentas bancarias
   * @returns Observable con la respuesta del servidor
   */
  sendBankTransferDetails(transferData: {
    phoneNumber: string;
    orderNumber: string;
    total: number;
    bankAccounts: any[];
  }): Observable<any> {
    return this.http.post(
      `${this.apiUrl}/whatsapp/send-bank-transfer`,
      transferData
    );
  }
}
