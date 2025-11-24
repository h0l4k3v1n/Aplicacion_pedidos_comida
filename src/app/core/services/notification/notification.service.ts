import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';
import { Notification, NotificationResponse } from '../../models/notification.model';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) { }

  getUserNotifications(userId: number): Observable<NotificationResponse> {
    return this.http.get<NotificationResponse>(`${this.apiUrl}/notifications/user/${userId}`);
  }

  getUnreadNotifications(userId: number): Observable<NotificationResponse> {
    return this.http.get<NotificationResponse>(`${this.apiUrl}/notifications/user/${userId}/unread`);
  }

  markAsRead(notificationId: number): Observable<NotificationResponse> {
    return this.http.patch<NotificationResponse>(`${this.apiUrl}/notifications/${notificationId}/read`, {});
  }

  markAllAsRead(userId: number): Observable<NotificationResponse> {
    return this.http.patch<NotificationResponse>(`${this.apiUrl}/notifications/user/${userId}/read-all`, {});
  }

  createNotification(notification: Notification): Observable<NotificationResponse> {
    return this.http.post<NotificationResponse>(`${this.apiUrl}/notifications`, notification);
  }

  deleteNotification(notificationId: number): Observable<NotificationResponse> {
    return this.http.delete<NotificationResponse>(`${this.apiUrl}/notifications/${notificationId}`);
  }
}
