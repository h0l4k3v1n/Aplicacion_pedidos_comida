import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CategoryService } from '../../../services/category/category.service';
import { LocationService } from '../../../services/location/location.service';
import { ProductService } from '../../../services/product/product.service';

@Component({
  selector: 'app-product-create-dialog',
  templateUrl: './product-create-dialog.component.html',
  styleUrls: ['./product-create-dialog.component.css']
})
export class ProductCreateDialogComponent implements OnInit {
  accion: any;
  productForm!: FormGroup;
  btn: any;
  btn2 = false;
  supplierList: any;
  categoryList: any;
  locationList: any;
  supplierSelected: any;
  categorySelected: any;
  locationSelected: any;
  isDesktop!: boolean; // Manejo de tipo de dispositivo

  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public key: string,
    private dialogRef: MatDialogRef<ProductCreateDialogComponent>,
    private _productService: ProductService,
    private _toastService: ToastrService,
    private _categoryService: CategoryService,
    private _locationService: LocationService
  ){
    this.productForm = this.fb.group({
      nombre: ['', Validators.required],
      descripcion: ['', Validators.required],
      precio: ['', [Validators.required, Validators.min(0.01)]],
      categoria_id: [null, Validators.required],
      imagen_url: ['', Validators.required],
      tiempo_preparacion: ['', [Validators.required, Validators.min(1)]],
      stock_actual: ['', [Validators.required, Validators.min(0)]],
      stock_minimo: ['', [Validators.required, Validators.min(0)]],
      disponible: [true, Validators.required]
    })

    if(key === ''){
      this.accion = 'Añadir un nuevo';
      this.productForm.get('categoria_id')?.setValue(null);
      this.btn = 'Guardar'
    }else{
      this.accion = 'Actualizar datos de '
      this.disabledForm();
      this.setValuesForm(key[1]);
      this.btn = 'Editar'
    }
  }

  // Metodo para deshabilitar el formulario
  disabledForm(){
    this.productForm.get('nombre')?.disable();
    this.productForm.get('descripcion')?.disable();
    this.productForm.get('precio')?.disable();
    this.productForm.get('categoria_id')?.disable();
    this.productForm.get('imagen_url')?.disable();
    this.productForm.get('tiempo_preparacion')?.disable();
    this.productForm.get('stock_actual')?.disable();
    this.productForm.get('stock_minimo')?.disable();
    this.productForm.get('disponible')?.disable();
  }

  // Metodo para habilitar el formulario
  enabledForm(){
    this.productForm.get('nombre')?.enable();
    this.productForm.get('descripcion')?.enable();
    this.productForm.get('precio')?.enable();
    this.productForm.get('categoria_id')?.enable();
    this.productForm.get('imagen_url')?.enable();
    this.productForm.get('tiempo_preparacion')?.enable();
    this.productForm.get('stock_actual')?.enable();
    this.productForm.get('stock_minimo')?.enable();
    this.productForm.get('disponible')?.enable();
  }

  ngOnInit(): void {
    this.checkDeviceType();

    this._categoryService.getActiveCategories().subscribe({
      next: (response: any) => {
        if (response.success && response.data) {
          this.categoryList = response.data;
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

  onResize(event: Event): void {
    this.checkDeviceType();
  }

  private checkDeviceType(): void {
    this.isDesktop = window.innerWidth > 768;
  }

  // Metodo para setear los valores en el formulario
  setValuesForm(data: any){
    this.productForm.get('nombre')?.setValue(data.nombre);
    this.productForm.get('descripcion')?.setValue(data.descripcion);
    this.productForm.get('precio')?.setValue(data.precio);
    this.productForm.get('categoria_id')?.setValue(data.categoria_id);
    this.productForm.get('imagen_url')?.setValue(data.imagen_url);
    this.productForm.get('tiempo_preparacion')?.setValue(data.tiempo_preparacion);
    this.productForm.get('stock_actual')?.setValue(data.stock_actual);
    this.productForm.get('stock_minimo')?.setValue(data.stock_minimo);
    this.productForm.get('disponible')?.setValue(data.disponible);
    this.categorySelected = data.categoria?.nombre;
  }

  // Metodo para guardar un producto
  saveProduct(){
    if(this.btn === 'Editar' ){
      this.btn2 == true;
      this.enabledForm();
      this.btn = 'Actualizar';
    }else{
      this.createProduct();
    }
  }

  // Metodo para actualizar un producto
  updateProduct(){
    if(this.productForm.valid){
      const product = {
        id: this.key[0],
        nombre: this.productForm.get('nombre')?.value,
        descripcion: this.productForm.get('descripcion')?.value,
        precio: this.productForm.get('precio')?.value,
        categoria_id: this.productForm.get('categoria_id')?.value,
        imagen_url: this.productForm.get('imagen_url')?.value,
        tiempo_preparacion: this.productForm.get('tiempo_preparacion')?.value,
        stock_actual: this.productForm.get('stock_actual')?.value,
        stock_minimo: this.productForm.get('stock_minimo')?.value,
        disponible: this.productForm.get('disponible')?.value
      }

      this._productService.updateProduct(product).subscribe(
        (data): any => {
          this._toastService.success('Producto actualizado con éxito', 'Correcto', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
          this.dialogRef.close('updated');
        },
        (error) => {
          this._toastService.error('Error al actualizar el producto', 'Error', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
        }
      );
    }
    else{
      this.productForm.markAllAsTouched();
    }
  }

  // Metodo para crear un producto nuevo
  createProduct(){
    if(this.productForm.valid){
      const product = {
        nombre: this.productForm.get('nombre')?.value,
        descripcion: this.productForm.get('descripcion')?.value,
        precio: this.productForm.get('precio')?.value,
        categoria_id: this.productForm.get('categoria_id')?.value,
        imagen_url: this.productForm.get('imagen_url')?.value,
        tiempo_preparacion: this.productForm.get('tiempo_preparacion')?.value,
        stock_actual: this.productForm.get('stock_actual')?.value,
        stock_minimo: this.productForm.get('stock_minimo')?.value,
        disponible: this.productForm.get('disponible')?.value
      }

      console.log("Crear Producto", product);

      this._productService.addProduct(product).subscribe({
        next: (response: any) => {
          this._toastService.success('Producto creado con éxito', 'Correcto', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
          this.dialogRef.close('created');
        },
        error: (error) => {
          this._toastService.error('Error al crear el producto', 'Error', {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          });
        }
      });
    }
    else{
      this.productForm.markAllAsTouched();
    }
  }

  //Metodo de cancelar
  cancelar():void{
    this.dialogRef.close();
  }
}
