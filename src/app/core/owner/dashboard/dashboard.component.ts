import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ReportService } from '../../services/report/report.service';
import { OrderService } from '../../services/order/order.service';
import { ReservationService } from '../../services/reservation/reservation.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit {
  sidebarOpen = false;
  metrics: any;
  customers: any;
  orders: any[] = [];
  reservations: any[] = [];



  constructor(
    private router: Router,
    private _report: ReportService,
    private _orders: OrderService,
    private _reservation: ReservationService) {}

  ngOnInit(): void {
    this.checkScreenSize();
    this.reportDashboardView();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkScreenSize();
  }

  private reportDashboardView(): void {
    this._report.getDashboardStats().subscribe({
      next: (response) => {
        this.metrics = response.data.metrics;
      },
      error: (error) => {
        console.error('Error reporting dashboard view:', error);
      },
    });

    this._report.getCustomersReport().subscribe({
      next: (response) => {
        this.customers = response.data.customers;
      },
      error: (error) => {
        console.error('Error fetching customers report:', error);
      },
    });

    this._orders.getAllOrders().subscribe({
      next: (response: any) => {
        this.orders = response.data.orders;
        this.orders = this.orders.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
      },
      error: (error) => {
        console.error('Error fetching orders:', error);
      },
    });

    this._reservation.getAllReservations().subscribe({
      next: (response: any) => {
        this.reservations = response.data.reservations;
        this.reservations = this.reservations.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5);
      },
      error: (error) => {
        console.error('Error fetching reservations:', error);
      },
    });
  }

  private checkScreenSize(): void {
    if (window.innerWidth >= 992) {
      this.sidebarOpen = true;
    } else {
      this.sidebarOpen = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }

  goToOrder(): void {
    this.router.navigate(['/owner/orders']).then(
      (success) => console.log('Navegación exitosa:', success),
      (error) => console.error('Error de navegación:', error)
    );
  }

  goToReservation(): void {
    this.router.navigate(['/owner/reservation']).then(
      (success) => console.log('Navegación exitosa:', success),
      (error) => console.error('Error de navegación:', error)
    );
  }
}
