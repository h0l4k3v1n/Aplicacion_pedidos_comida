import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../../services/category/category.service';

@Component({
  selector: 'app-category-create-dialog',
  templateUrl: './category-create-dialog.component.html',
  styleUrls: ['./category-create-dialog.component.css']
})
export class CategoryCreateDialogComponent implements OnInit {
  accion: any;
  categoryForm!: FormGroup;
  btn: any;
  btn2 = false;
  isDesktop!: boolean;

  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public key: string,
    private dialogRef: MatDialogRef<CategoryCreateDialogComponent>,
    private _categoryService: CategoryService,
    private _toastService: ToastrService
  ){
    this.categoryForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: [''],
      estado: [true, Validators.required]
    })

    if(key === ''){
      this.accion = 'Añadir una nueva';
      this.btn = 'Guardar'
    }else{
      this.accion = 'Actualizar datos de '
      this.disabledForm();
      this.setValuesForm(key[1]);
      this.btn = 'Editar'
    }
  }

  disabledForm(){
    this.categoryForm.get('nombre')?.disable();
    this.categoryForm.get('descripcion')?.disable();
    this.categoryForm.get('estado')?.disable();
  }

  enabledForm(){
    this.categoryForm.get('nombre')?.enable();
    this.categoryForm.get('descripcion')?.enable();
    this.categoryForm.get('estado')?.enable();
  }

  ngOnInit(): void {
    this.checkDeviceType();
  }

  onResize(event: Event): void {
    this.checkDeviceType();
  }

  private checkDeviceType(): void {
    this.isDesktop = window.innerWidth > 768;
  }

  setValuesForm(data: any){
    this.categoryForm.get('nombre')?.setValue(data.nombre);
    this.categoryForm.get('descripcion')?.setValue(data.descripcion);
    this.categoryForm.get('estado')?.setValue(data.activo == 1 ? 'activo' : 'inactivo');
  }

  saveCategory(){
    if(this.btn === 'Editar' ){
      this.btn2 == true;
      this.enabledForm();
      this.btn = 'Actualizar';
    }else{
      this.createCategory();
    }
  }

  updateCategory(){
    if(this.categoryForm.valid){
      const category = {
        nombre: this.categoryForm.get('nombre')?.value,
        descripcion: this.categoryForm.get('descripcion')?.value,
        activo: this.categoryForm.get('estado')?.value == 'activo' ? 1 : 0
      }

      console.log("Actualizar Categoria", category)

      this._categoryService.updateCategory(Number(this.key[0]), category).subscribe(
        (data): any => {
          this._toastService.success('Categoría actualizada con éxito', 'Correcto', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
          this.dialogRef.close('updated');
        },
        (error) => {
          this._toastService.error('Error al actualizar la categoría', 'Error', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
        }
      );
    }
    else{
      this.categoryForm.markAllAsTouched();
    }
  }

  createCategory(){
    if(this.categoryForm.valid){
      const category = {
        nombre: this.categoryForm.get('nombre')?.value,
        descripcion: this.categoryForm.get('descripcion')?.value,
        activo: this.categoryForm.get('estado')?.value == 'activo' ? 1 : 0
      }

      this._categoryService.createCategory(category).subscribe({
        next: (response: any) => {
          this._toastService.success('Categoría creada con éxito', 'Correcto', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
          this.dialogRef.close('created');
        },
        error: (error: any) => {
          this._toastService.error('Error al crear la categoría', 'Error', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
        }
      });
    }
    else{
      this.categoryForm.markAllAsTouched();
    }
  }

  cancelar():void{
    this.dialogRef.close();
  }
}
