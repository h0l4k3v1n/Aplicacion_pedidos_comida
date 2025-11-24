import { Component, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../../services/category/category.service';
import { MatDialog } from '@angular/material/dialog';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';

@Component({
  selector: 'app-category-settings-dialog',
  templateUrl: './category-settings-dialog.component.html',
  styleUrls: ['./category-settings-dialog.component.css']
})
export class CategorySettingsDialogComponent implements OnInit {
  categoryList: any[] = [];
  loading: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<CategorySettingsDialogComponent>,
    private toastr: ToastrService,
    private categoryService: CategoryService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.loading = true;
    this.categoryService.getAllCategories().subscribe({
      next: (response: any) => {
        this.categoryList = response.data;
        this.loading = false;
      },
      error: (error) => {
        this.toastr.error('Error al cargar categorías', 'Error', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        });
        this.loading = false;
      }
    });
  }

  openDeleteDialog(categoryId: number, categoryName: string): void {
    if (this.dialog.openDialogs.length > 1) {
      return;
    }

    this.dialog.open(DeleteDialogComponent, {
      width: '500px',
      maxWidth: '95vw',
      height: 'auto',
      maxHeight: '90vh',
      panelClass: 'centered-dialog',
      autoFocus: true,
      disableClose: true,
      hasBackdrop: true,
      backdropClass: 'custom-backdrop',
      data: [categoryId, 'category']
    }).afterClosed().subscribe((result) => {
      if (result === 'deleted') {
        this.toastr.success('Categoría eliminada con éxito', 'Categoría Eliminada', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'increasing',
        });
        this.loadCategories();
      } else if (result === 'error') {
        this.toastr.error('Error al eliminar la categoría', 'Error', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        });
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
