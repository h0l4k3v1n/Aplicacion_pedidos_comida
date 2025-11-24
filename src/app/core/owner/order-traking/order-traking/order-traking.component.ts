import { Component, HostListener, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { OrderDetailDialogComponent } from '../order-detail-dialog/order-detail-dialog.component';
import { Router } from '@angular/router';
import { OrderService } from 'src/app/core/services/order/order.service';

interface OrderItem {
  producto_nombre: string;
  cantidad: string;
  precio_unitario?: string;
}

interface Order {
  id: string;
  numero_orden: string;
  usuario: {
    nombre: string;
    apellido: string;
    telefono: string;
  };
  mesa: string;
  fecha_entrega_programada: string;
  estado: string;
  total: string;
  items: OrderItem[];
}

@Component({
  selector: 'app-order-traking',
  templateUrl: './order-traking.component.html',
  styleUrls: ['./order-traking.component.css'],
})
export class OrderTrakingComponent implements OnInit {
  sidebarOpen = false;
  isDesktop!: boolean;

  query = '';
  orders: Order[] = [];
  filtered: Order[] = [];

  selectedOrder: Order | null = null;

  constructor(private router: Router, private _orderService: OrderService) {

  }

  ngOnInit(): void {
    this.checkDeviceType();
    this.checkScreenSize();
    this.initializeOrders();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkDeviceType();
    this.checkScreenSize();
  }

  private checkDeviceType(): void {
    this.isDesktop = window.innerWidth > 768;
  }

  private checkScreenSize(): void {
    if (window.innerWidth >= 992) {
      this.sidebarOpen = true;
    } else {
      this.sidebarOpen = false;
    }
  }

  initializeOrders(): void {
    this._orderService.getAllOrders().subscribe((response) => {
      if (response && response.success) {
        this.orders = response.data.orders;
        this.filtered = [...this.orders];
      }
    });
  }

  search(): void {
    const q = this.query.trim().toLowerCase();
    if (!q) {
      this.filtered = [...this.orders];
      return;
    }
    this.filtered = this.orders.filter((o) =>
      [o.numero_orden, o.usuario.nombre, o.usuario.apellido, o.mesa, o.estado]
        .join(' ')
        .toLowerCase()
        .includes(q)
    );
  }

  clear(): void {
    this.query = '';
    this.search();
  }

  trackByOrderId(index: number, order: Order): string {
    return order.id;
  }

  getStatusClass(status: string): string {
    switch (status.toUpperCase()) {
      case 'PENDIENTE':
        return 'status-preparing';
      case 'CONFIRMADO':
        return 'status-confirmed';
      case 'PREPARANDO':
        return 'status-preparing';
      case 'ENVIADO':
        return 'status-in-transit';
      case 'ENTREGADO':
        return 'status-delivered';
      case 'CANCELADO':
        return 'status-cancelled';
      default:
        return 'status-preparing';
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }

  callCustomer(order: Order, event: Event): void {
    event.stopPropagation();
    

    if (order.usuario.telefono) {
      const phoneNumber = order.usuario.telefono.replace(/\s+/g, '');
      window.open(`tel:${phoneNumber}`, '_self');
    }
  }

  navigateToOrderDetail(orderId: string): void {
    this.router.navigate(['/owner/orderDetail', orderId]);
  }

  getStatusIcon(status: string): string {
    const statusLower = status.toLowerCase();
    if (
      statusLower.includes('pendiente')
    ) {
      return 'fas fa-clock';
    } else if (
      statusLower.includes('confirmado')
    ) {
      return 'fas fa-check-circle';
    } else if (
      statusLower.includes('preparando')
    ) {
      return 'fas fa-fire-burner';
    } else if (statusLower.includes('enviado')) {
      return 'fas fa-truck';
    } else if (statusLower.includes('entregado')) {
      return 'fas fa-circle-check';
    } else if (statusLower.includes('cancelado')) {
      return 'fas fa-ban';
    }
    return 'fas fa-circle';
  }


}
