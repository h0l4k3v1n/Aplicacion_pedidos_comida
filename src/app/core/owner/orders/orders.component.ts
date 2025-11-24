import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  OnDestroy,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, NavigationStart } from '@angular/router';
import { OrderService } from 'src/app/core/services/order/order.service';
import { AuthService } from 'src/app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';
import { OrderCreateDialogComponent } from './order-create-dialog/order-create-dialog.component';
import { OrderStatusDialogComponent } from './order-status-dialog/order-status-dialog.component';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';

@Component({
  selector: 'app-orders',
  templateUrl: './orders.component.html',
  styleUrls: ['./orders.component.css'],
})
export class OrdersComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'numero_orden',
    'fecha',
    'tipo',
    'estado',
    'metodo_pago',
    'total',
    'acciones',
  ];
  dataSource: any[] = [];
  dataOrder = new MatTableDataSource<any>();
  searchTerm: string = '';
  isDesktop!: boolean;
  listOrder: any[] = [];
  noResults: boolean = false;
  sidebarOpen = false;
  private routerSubscription?: Subscription;
  userRole: string = ' '; // Valor por defecto
  user: any;
  userOrders: any[] = [];

  constructor(
    private dialog: MatDialog,
    private _orderService: OrderService,
    private _authService: AuthService,
    private _toastService: ToastrService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.checkDeviceType();
    this.checkScreenSize();
    this.getUserInfo();
    this.loadData();

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        this.dialog.closeAll();
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    this.dialog.closeAll();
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

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }

  getUserInfo() {
    this._authService.getUser().subscribe({
      next: (response: any) => {
        const userData =
          typeof response === 'string' ? JSON.parse(response) : response;
        this.user = userData;
        this.userRole = userData.rol || 'OWNER'; 
      },
      error: (err) => {
        console.error('Error al obtener usuario:', err);
        this.userRole = 'OWNER';
      },
    });
  }

  loadData() {
    this._orderService.getAllOrders().subscribe({
      next: (list: any) => {
        if (list && list.data) {
          this.listOrder = list.data.orders || list.data || [];
        } else {
          this.listOrder = list || [];
        }

        if (this.userRole === 'CUSTOMER' && this.user) {
          this.userOrders = this.listOrder.filter((order: any) => {
            return order.usuario_id === this.user.id;
          });
        } else {
          this.dataOrder = new MatTableDataSource<any>(this.listOrder);
          setTimeout(() => {
            if (this.paginator) {
              this.dataOrder.paginator = this.paginator;
            }
          }, 0);
          this.dataSource = this.listOrder;
        }
      },
      error: (err) => {
        console.error('Error al cargar pedidos:', err);
        this.listOrder = [];
        this.userOrders = [];
        this.dataOrder = new MatTableDataSource<any>([]);
      },
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataOrder.filterPredicate = (data: any, filter: string) => {
      return (
        data.numero_orden?.toLowerCase().includes(filter) ||
        data.estado?.toLowerCase().includes(filter)
      );
    };
    this.dataOrder.filter = filterValue;
    this.checkNoResults();
  }

  checkNoResults() {
    this.noResults = this.dataOrder.filteredData.length === 0;
  }

  openCreateOrderDialog() {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(OrderCreateDialogComponent, {
        width: '850px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [''],
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'created') {
          this._toastService.success(
            'Pedido creado con éxito',
            'Pedido Creado',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'increasing',
            }
          );
          this.loadData();
        }
      });
  }

  openDeleteDialog(id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(DeleteDialogComponent, {

        width: '500px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [id, 'orders'],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'deleted') {
          this._toastService.success(
            'Pedido eliminado con éxito',
            'Pedido Eliminado',
            {
              timeOut: 2000,
              progressBar: true,
              progressAnimation: 'increasing',
            }
          );
          await this.loadData();
        } else if (result === 'canceled') {
          this._toastService.info(
            'Eliminación cancelada',
            'Eliminación cancelada',
            {
              timeOut: 2000,
              progressBar: true,
              progressAnimation: 'decreasing',
            }
          );
        } else if (result === 'error') {
          this._toastService.error('Error al eliminar el pedido', 'Error', {
            timeOut: 2000,
            progressBar: true,
            progressAnimation: 'decreasing',
          });
        }
      });
  }

  viewOrder(order: any, order_id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(OrderCreateDialogComponent, {
        width: '650px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [order, order_id],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'updated') {
          await this.loadData();
        }
      });
  }

  openStatusDialog(order: any): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.dialog
      .open(OrderStatusDialogComponent, {
        width: '600px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: {
          order: order
        }
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'updated') {
          this.loadData();
        }
      });
  }

  getEstadoClass(estado: string): string {
    const estadoMap: any = {
      PENDIENTE: 'status-pending',
      CONFIRMADO: 'status-processing',
      PREPARANDO: 'status-preparing',
      ENVIADO: 'status-shipping',
      ENTREGADO: 'status-delivered',
      CANCELADO: 'status-cancelled',
    };
    return estadoMap[estado?.toUpperCase()] || 'status-pending';
  }
}
