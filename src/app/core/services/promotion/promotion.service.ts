import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Promotion, PromotionResponse } from '../../models/promotion.model';

@Injectable({
  providedIn: 'root',
})
export class PromotionService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getAllPromotions(): Observable<PromotionResponse> {
    return this.http.get<PromotionResponse>(`${this.apiUrl}/promotions`);
  }

  getActivePromotions(): Observable<PromotionResponse> {
    return this.http.get<PromotionResponse>(`${this.apiUrl}/promotions/active`);
  }

  getPromotionById(id: number): Observable<PromotionResponse> {
    return this.http.get<PromotionResponse>(`${this.apiUrl}/promotions/${id}`);
  }

  createPromotion(promotion: Promotion): Observable<PromotionResponse> {
    return this.http.post<PromotionResponse>(
      `${this.apiUrl}/promotions`,
      promotion
    );
  }

  addPromotion(promotion: Promotion): Observable<PromotionResponse> {
    return this.createPromotion(promotion);
  }

  updatePromotion(id: any, promotion: any): Observable<PromotionResponse> {
    return this.http.put<PromotionResponse>(
      `${this.apiUrl}/promotions/${id}`,
      promotion
    );
  }

  deletePromotion(id: number): Observable<PromotionResponse> {
    return this.http.delete<PromotionResponse>(
      `${this.apiUrl}/promotions/${id}`
    );
  }

  getPromotionByCode(code: string): Observable<PromotionResponse> {
    return this.http.get<PromotionResponse>(
      `${this.apiUrl}/promotions/code/${code}`
    );
  }

  validatePromotionCode(code: string): Observable<PromotionResponse> {
    return this.http.post<PromotionResponse>(
      `${this.apiUrl}/promotions/validate`,
      { codigo: code }
    );
  }

  getPromotionStats(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/promotions/stats`);
  }

  togglePromotion(id: number): Observable<PromotionResponse> {
    return this.http.patch<PromotionResponse>(
      `${this.apiUrl}/promotions/${id}/toggle`,
      {}
    );
  }

  applyPromotion(orderId: number, promotionId: number): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/promotions/apply`, {
      pedido_id: orderId,
      promocion_id: promotionId,
    });
  }
}
