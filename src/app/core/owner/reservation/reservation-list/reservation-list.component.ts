import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  OnDestroy,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, NavigationStart } from '@angular/router';
import { ReservationCreateDialogComponent } from '../reservation-create-dialog/reservation-create-dialog.component';
import { ReservationSettingsDialogComponent } from '../reservation-settings-dialog/reservation-settings-dialog.component';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';
import { ReservationService } from 'src/app/core/services/reservation/reservation.service';
import { AuthService } from 'src/app/core/services/auth/auth.service';
import { ToastrService } from 'ngx-toastr';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-reservation-list',
  templateUrl: './reservation-list.component.html',
  styleUrls: ['./reservation-list.component.css'],
})
export class ReservationListComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'identification',
    'name',
    'date',
    'hour',
    'persons',
    'phone_number',
    'email',
    'state',
    'acciones',
  ];
  dataSource: any[] = [];
  dataReservation = new MatTableDataSource<any>();
  searchTerm: string = '';
  isDesktop!: boolean;
  listReservation: any[] = [];
  noResults: boolean = false;
  sidebarOpen = false;
  private routerSubscription?: Subscription;
  userRole: string = '';
  user: any;
  userReservations: any[] = [];

  constructor(
    private dialog: MatDialog,
    private _reservationService: ReservationService,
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
        this.userRole = userData.rol;
      },
      error: (err) => {
        console.error('Error al obtener usuario:', err);
      },
    });
  }

  loadData() {
    this._reservationService.getAllReservation().subscribe((list) => {
      this.listReservation = list.data.reservations;
      if (this.userRole === 'CUSTOMER' && this.user) {
        this.userReservations = this.listReservation.filter(
          (reservation: any) => {
            return reservation.usuario_id === this.user.id;
          }
        );
      } else {
        this.dataReservation = new MatTableDataSource<any>(
          this.listReservation
        );
        this.dataReservation.paginator = this.paginator;
        this.dataSource = this.listReservation;
      }
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataReservation.filterPredicate = (data: any, filter: string) => {
      const cedula = data.usuario?.cedula?.toLowerCase() || '';
      const nombre = data.nombre_contacto?.toLowerCase() || '';
      const email = data.email_contacto?.toLowerCase() || '';
      return (
        cedula.includes(filter) ||
        nombre.includes(filter) ||
        email.includes(filter)
      );
    };
    this.dataReservation.filter = filterValue;
    this.checkNoResults();
  }

  checkNoResults() {
    this.noResults = this.dataReservation.filteredData.length === 0;
  }

  openSettingsDialog() {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.dialog
      .open(ReservationSettingsDialogComponent, {
        width: '500px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'saved') {
          // Configuración guardada
        }
      });
  }

  openCreateReservationDialog() {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    // Validar límite de reservas antes de abrir el diálogo
    const maxLimit = localStorage.getItem('maxReservationsPerDay');
    if (maxLimit) {
      const today = new Date().toISOString().split('T')[0];
      const todayReservations = this.listReservation.filter((reservation: any) => {
        const reservationDate = reservation.fecha_reserva;
        return reservationDate === today;
      });

      if (todayReservations.length >= parseInt(maxLimit, 10)) {
        this._toastService.warning(
          `Se ha alcanzado el límite de ${maxLimit} reservas para hoy`,
          'Límite Alcanzado',
          {
            progressBar: true,
            timeOut: 3000,
            progressAnimation: 'decreasing',
          }
        );
        return;
      }
    }

    this.dialog
      .open(ReservationCreateDialogComponent, {
        width: '650px',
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
            'Reserva creada con éxito',
            'Reserva Creada',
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
        data: [id, 'reservation'],
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'deleted') {
          this._toastService.success(
            'Reserva eliminada con éxito',
            'Reserva Eliminada',
            {
              timeOut: 2000,
              progressBar: true,
              progressAnimation: 'increasing',
            }
          );
          this.loadData();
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
          this._toastService.error('Error al eliminar la reserva', 'Error', {
            timeOut: 2000,
            progressBar: true,
            progressAnimation: 'decreasing',
          });
        }
      });
  }

  openEditDialog(element: any, element_id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.dialog
      .open(ReservationCreateDialogComponent, {
        width: '650px',
        maxWidth: '95vw',
        height: 'auto',
        maxHeight: '90vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [element_id, element],
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'updated') {
          this._toastService.success(
            'Reserva actualizada con éxito',
            'Reserva Actualizada',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            }
          );
          this.loadData();
        }
      });
  }

  getEstadoClass(estado: string): string {
    const estadoMap: any = {
      COMPLETADA: 'status-completed',
      NO_ASISTIO: 'status-absent',
      CANCELADA: 'status-cancelled',
      CONFIRMADA: 'status-confirmed',
      PENDIENTE: 'status-pending',
      EN_USO: 'status-used',
    };
    return estadoMap[estado?.toUpperCase()] || 'status-completed';
  }
}
