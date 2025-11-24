import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { CategoryCreateDialogComponent } from '../category-create-dialog/category-create-dialog.component';
import { DeleteDialogComponent } from '../../../../shared/components/delete-dialog/delete-dialog.component';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../../services/category/category.service';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material/table';

@Component({
  selector: 'app-category-list',
  templateUrl: './category-list.component.html',
  styleUrls: ['./category-list.component.css']
})
export class CategoryListComponent implements OnInit {
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  sidebarOpen = true;
  listCategory: any[] = [];
  dataCategory = new MatTableDataSource<any>();
  displayedColumns: string[] = ['nombre', 'descripcion', 'estado', 'acciones'];
  noResults = false;

  constructor(
    private dialog: MatDialog,
    private _categoryService: CategoryService,
    private _toastService: ToastrService
  ) {}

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
    this._categoryService.getAllCategories().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.listCategory = response.data;
          this.dataCategory = new MatTableDataSource<any>(response.data);
          this.dataCategory.paginator = this.paginator;
          this.noResults = this.listCategory.length === 0;
        }
      },
      error: (error) => {
        this._toastService.error('Error al cargar categorías', 'Error', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        });
      }
    });
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value.trim().toLowerCase();
    this.dataCategory.filterPredicate = (data: any, filter: string) => {
      const matchesNombre = data.nombre.toLowerCase().includes(filter);
      const matchesDescripcion = data.descripcion ? data.descripcion.toLowerCase().includes(filter) : false;
      return matchesNombre || matchesDescripcion;
    };
    this.dataCategory.filter = filterValue;
  }

  openCreateCategoryDialog(): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(CategoryCreateDialogComponent, {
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
  openEditDialog(element: any, element_id: number): void {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog.open(CategoryCreateDialogComponent, {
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
