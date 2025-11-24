import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  OnDestroy,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, NavigationStart } from '@angular/router';
import { CustomerCreateComponent } from 'src/app/core/owner/customer/customer-create/customer-create.component';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';
import { CustomerService } from 'src/app/core/services/customer/customer.service';
import { ToastrService } from 'ngx-toastr';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

export class Customer {  
  name!: string;
  surname!: string;
  identification!: string;
  phone_number!: string;
  email!: string;
}

@Component({
  selector: 'app-customer-list',
  templateUrl: './customer-list.component.html',
  styleUrls: ['./customer-list.component.css'],
})

export class CustomerListComponent implements OnInit, OnDestroy {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  displayedColumns: string[] = [
    'identification',
    'name',
    'surname',
    'phone_number',
    'email',
    'acciones',
  ];
  dataSource: Customer[] = [];
  dataCustomer = new MatTableDataSource<Customer>();
  searchTerm: string = '';
  isDesktop!: boolean;
  listCustomer: Customer[] = [];
  noResults: boolean = false;
  sidebarOpen = false;
  private routerSubscription?: Subscription;

  constructor(
    private dialog: MatDialog,
    private _customerService: CustomerService,
    private _toastService: ToastrService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.checkDeviceType();
    this.checkScreenSize();
    await this.loadData();

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        this.dialog.closeAll();
      }
    );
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

  async loadData() {
    this._customerService.getAllCustomers().subscribe((list) => {
      const customers = list.data.filter((user: any) => user.rol === 'CUSTOMER' || user.rol === 'customer');
      this.listCustomer = customers;
      this.dataCustomer = new MatTableDataSource<Customer>(customers);
      this.dataCustomer.paginator = this.paginator;
      this.dataSource = customers;
    });
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value
      .trim()
      .toLowerCase();
    this.dataCustomer.filterPredicate = (data: any, filter: string) => {
      return data.cedula.toLowerCase().includes(filter);
    };
    this.dataCustomer.filter = filterValue;
    this.checkNoResults();
  }

  checkNoResults() {
    this.noResults = this.dataCustomer.filteredData.length === 0;
  }

  openCreateCustomerDialog() {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(CustomerCreateComponent, {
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
    }).afterClosed()
      .subscribe(async (result) => {
        if (result === 'created') {
          await this.loadData();
        }
      }
    );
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
        data: [id, 'customer'],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'deleted') {
          this._toastService.success(
            'Cliente eliminado con éxito',
            'Cliente Eliminado',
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
          this._toastService.error('Error al eliminar el cliente', 'Error', {
            timeOut: 2000,
            progressBar: true,
            progressAnimation: 'decreasing',
          });
        }
      }
    );
  }

  openEditDialog(element: any, element_id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(CustomerCreateComponent, {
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
      .subscribe(async (result) => {
        if (result === 'updated') {
          await this.loadData();
        }
      }
    );
  }
}
