import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { ProductCreateDialogComponent } from '../product-create-dialog/product-create-dialog.component';
import { DeleteDialogComponent } from '../../../../shared/components/delete-dialog/delete-dialog.component';
import { ToastrService } from 'ngx-toastr';
import { ProductService } from '../../../services/product/product.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';


@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit{
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  sidebarOpen = true;
  listProduct: any[] = [];
  dataProduct = new MatTableDataSource<any>();
  displayedColumns: string[] = ['nombre', 'descripcion', 'categoria', 'precio', 'disponible', 'acciones'];
  noResults = false;

  constructor(
    private dialog: MatDialog,
    private _productService: ProductService,
    private _toastService: ToastrService
  ){}

  async ngOnInit(): Promise<void> {
    await this.loadData();
  }

  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean) {
    this.sidebarOpen = isOpen;
  }

  async loadData() {
    this._productService.getAllProducts().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.listProduct = response.data.products;
          this.dataProduct = new MatTableDataSource<any>(response.data.products);
          this.dataProduct.paginator = this.paginator;
          this.noResults = this.listProduct.length === 0;
        }
      },
      error: (error) => {
        this._toastService.error('Error al cargar productos', 'Error', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataProduct.filterPredicate = (data: any, filter: string) => {
      const matchesNombre = data.nombre.toLowerCase().includes(filter);
      const matchesDescripcion = data.descripcion ? data.descripcion.toLowerCase().includes(filter) : false;
      const matchesCategoria = data.categoria.nombre ? data.categoria.nombre.toLowerCase().includes(filter) : false;
      return matchesNombre || matchesDescripcion || matchesCategoria;
    };
    this.dataProduct.filter = filterValue;
  }

  openCreateProductDialog(): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(ProductCreateDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      panelClass: 'centered-dialog',
      autoFocus: true,
      disableClose: true,
      hasBackdrop: true,
      backdropClass: 'custom-backdrop',
      data: '',
    }).afterClosed().subscribe(async result => {
      if (result === 'created') {
        await this.loadData();
      }
    });
  }

  openDeleteDialog(id: number): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(DeleteDialogComponent, {
      width: '555px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      panelClass: 'centered-dialog',
      autoFocus: true,
      disableClose: true,
      hasBackdrop: true,
      backdropClass: 'custom-backdrop',
      data: [id, 'product']
    }).afterClosed().subscribe(async result => {
      if (result === 'deleted') {
        this._toastService.success('Producto eliminado con éxito', 'Producto Eliminado', {
          timeOut: 2000,
          progressBar: true,
          progressAnimation: 'increasing'
        });
        await this.loadData();
      } else if (result === 'error') {
        this._toastService.error('Error al eliminar el producto', 'Error', {
          timeOut: 2000,
          progressBar: true,
          progressAnimation: 'decreasing'
        });
      }
    });
  }

  openEditDialog(element: any, element_id: number): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(ProductCreateDialogComponent, {
      width: '600px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      panelClass: 'centered-dialog',
      autoFocus: true,
      disableClose: true,
      hasBackdrop: true,
      backdropClass: 'custom-backdrop',
      data: [element_id, element],
    }).afterClosed().subscribe(async result => {
      if (result === 'updated') {
        await this.loadData();
      }
    });
  }
}
