import { Component, Input, Output, EventEmitter, OnInit, HostListener } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { OrderService } from 'src/app/core/services/order/order.service';

interface OrderItem {
  producto_nombre: string;
  cantidad: string;
  precio_unitario: string;
  subtotal: string;
}

interface StatusHistory {
  id: string;
  estado_anterior: string | null;
  estado_nuevo: string;
  usuario_id: string | null;
  notas: string | null;
  fecha_cambio: string;
  usuario: {
    nombre: string;
    apellido: string;
    email: string;
    rol: string;
  } | null;
}

interface Order {
  id: string;
  numero_orden: string;
  usuario_id: string;
  tipo_entrega: string;
  mesa: string;
  estado: string;
  fecha_pedido: string;
  fecha_entrega: string | null;
  fecha_entrega_programada: string;
  subtotal: string;
  impuestos: string;
  descuento: string;
  total: string;
  metodo_pago_preferido: string;
  estado_pago: string;
  notas_cliente: string | null;
  tiempo_estimado: number;
  items: OrderItem[];
  history_status: StatusHistory[];
}

@Component({
  selector: 'app-order-detail-dialog',
  templateUrl: './order-detail-dialog.component.html',
  styleUrls: ['./order-detail-dialog.component.css'],
})
export class OrderDetailDialogComponent implements OnInit {
  @Input() selectedOrder: Order | null = null;
  @Output() closeDetail = new EventEmitter<void>();

  sidebarOpen = false;
  order!: Order;
  orderId: any;
  isDesktop!: boolean;
  
  constructor(private route: ActivatedRoute, private router: Router, private _orderService: OrderService) {
    this.orderId = this.route.snapshot.paramMap.get('id');
  }

  ngOnInit(): void {
    this._orderService.getOrderById(this.orderId).subscribe((response) => {
      if (response && response.success) {
        this.order = response.data;
      }
    });
  }

  private checkScreenSize(): void {
    if (window.innerWidth >= 992) {
      this.sidebarOpen = true;
    } else {
      this.sidebarOpen = false;
    }
  }

  getStatusIcon(status: string): string {
    if (
      status.toLowerCase().includes('confirmado') ||
      status.toLowerCase().includes('recibido')
    ) {
      return 'fas fa-check-circle';
    } else if (status.toLowerCase().includes('preparando')) {
      return 'fas fa-clock';
    }
    return 'fas fa-circle';
  }

  callDeliveryPerson(): void {

  }

  closeDialog(): void {
    this.router.navigate(['/owner/seguimiento']);
  }


  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }
}
