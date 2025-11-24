import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { PromotionService } from 'src/app/core/services/promotion/promotion.service';

@Component({
  selector: 'app-promotion-create-dialog',
  templateUrl: './promotion-create-dialog.component.html',
  styleUrls: ['./promotion-create-dialog.component.css'],
})
export class PromotionCreateDialogComponent implements OnInit {
  accion: any;
  promotionForm!: FormGroup;
  btn: any;
  btn2 = false;
  isDesktop!: boolean;
  selectedFile: File | null = null;
  imagePreview: string | null = null;

  promotionTypes = [
    { value: 'percentage', label: 'Porcentaje de descuento' },
    { value: 'fixed_amount', label: 'Descuento fijo' },
    { value: 'loyalty_points', label: 'Puntos de lealtad' },
  ];

  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public key: any,
    private dialogRef: MatDialogRef<PromotionCreateDialogComponent>,
    private _promotionService: PromotionService,
    private _toastService: ToastrService
  ) {
    this.promotionForm = this.fb.group({
      titulo: ['', [Validators.required, Validators.minLength(3)]],
      descripcion: ['', [Validators.required, Validators.minLength(10)]],
      tipo: ['percentage', Validators.required],
      valor: ['', [Validators.required, Validators.min(0)]],
      codigo: ['', [Validators.required, Validators.minLength(3)]],
      fecha_inicio: ['', Validators.required],
      fecha_fin: ['', Validators.required],
      usos_maximos: ['', [Validators.required, Validators.min(1)]],
      estado: ['activa', Validators.required],
      imagen_url: [''],
    });

    if (key.length === 1) {
      this.accion = 'Añadir un nuevo';
      this.btn = 'Registrar';
    } else {
      this.accion = 'Actualizar datos de';
      this.disabledForm();
      this.setValuesForm(key[1]);
      this.btn = 'Editar';
    }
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

  disabledForm() {
    this.promotionForm.get('titulo')?.disable();
    this.promotionForm.get('descripcion')?.disable();
    this.promotionForm.get('tipo')?.disable();
    this.promotionForm.get('valor')?.disable();
    this.promotionForm.get('codigo')?.disable();
    this.promotionForm.get('fecha_inicio')?.disable();
    this.promotionForm.get('fecha_fin')?.disable();
    this.promotionForm.get('usos_maximos')?.disable();
    this.promotionForm.get('estado')?.disable();
    this.promotionForm.get('imagen_url')?.disable();
  }

  enabledForm() {
    this.promotionForm.get('titulo')?.enable();
    this.promotionForm.get('descripcion')?.enable();
    this.promotionForm.get('tipo')?.enable();
    this.promotionForm.get('valor')?.enable();
    this.promotionForm.get('codigo')?.enable();
    this.promotionForm.get('fecha_inicio')?.enable();
    this.promotionForm.get('fecha_fin')?.enable();
    this.promotionForm.get('usos_maximos')?.enable();
    this.promotionForm.get('estado')?.enable();
    this.promotionForm.get('imagen_url')?.enable();
  }

  setValuesForm(data: any) {
    this.promotionForm.patchValue({
      titulo: data.titulo,
      descripcion: data.descripcion,
      tipo: data.tipo,
      valor: data.valor,
      codigo: data.codigo,
      fecha_inicio: data.fecha_inicio,
      fecha_fin: data.fecha_fin,
      usos_maximos: data.uso_maximo,
      estado: data.activo == true ? 'activa' : 'expirada',
      imagen_url: data.imagen_url,
    });

    if (data.imagen_url) {
      this.imagePreview = data.imagen_url;
    }
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imagePreview = e.target.result;
      };
      reader.readAsDataURL(file);
    }
  }

  removeImage() {
    this.selectedFile = null;
    this.imagePreview = null;
    this.promotionForm.patchValue({ imagen_url: '' });
  }

  savePromotion() {
     if (this.btn === 'Editar') {
      this.btn2 = true;
      this.enabledForm();
      this.btn = 'Actualizar';
    } else if (this.btn === 'Actualizar') {
      this.updatePromotion();
    } else {
      this.createPromotion();
    }
  }

  async createPromotion() {
    if (this.promotionForm.valid) {
      const promotion = {
        activo: this.promotionForm.get('estado')?.value == 'activa' ? 1 : 0,
        ...this.promotionForm.value,
      };

      await this._promotionService.addPromotion(promotion).subscribe({
        next: () => {
          this.dialogRef.close('created');
        },
        error: (error) => {
          if (error.status === 200 || error.status === 201) {
            this.dialogRef.close('created');
          } else {
            this._toastService.error('Error al crear la promoción', 'Error', {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            });
          }
        },
      });
    } else {
      this.promotionForm.markAllAsTouched();
      this._toastService.warning(
        'Por favor completa todos los campos requeridos',
        'Formulario incompleto',
        {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        }
      );
    }
  }

  async updatePromotion() {
    if (this.promotionForm.valid) {
      const promotion = {
        activo: this.promotionForm.get('estado')?.value == 'activa' ? 1 : 0,
        ...this.promotionForm.getRawValue(),
      };

      await this._promotionService
        .updatePromotion(this.key[0], promotion)
        .subscribe({
          next: () => {
            this.dialogRef.close('updated');
          },
          error: (error) => {
            if (error.status === 200) {
              this.dialogRef.close('updated');
            } else {
              console.error('Error al actualizar:', error);
              this._toastService.error(
                error.error?.message || 'Error al actualizar la promoción',
                'Error',
                {
                  progressBar: true,
                  timeOut: 2000,
                  progressAnimation: 'decreasing',
                }
              );
            }
          },
        });
    } else {
      this.promotionForm.markAllAsTouched();
    }
  }

  closedModal() {
    this.dialogRef.close();
  }

  generateCode() {
    const randomCode =
      'PROMO' + Math.random().toString(36).substr(2, 8).toUpperCase();
    this.promotionForm.patchValue({ codigo: randomCode });
  }
}
