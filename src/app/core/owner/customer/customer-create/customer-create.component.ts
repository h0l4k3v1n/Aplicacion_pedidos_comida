import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { first } from 'rxjs';
import { CustomerService } from 'src/app/core/services/customer/customer.service';
import { EcuadorIdValidatorService } from 'src/app/shared/ecuador-id-validator/ecuador-id-validator.service';

function forbiddenPhoneValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) {
    return null;
  }

  const phone = control.value.toString();

  // Validar patrones prohibidos
  if (phone.startsWith('090') || phone.startsWith('091') || phone.startsWith('092')) {
    return { forbiddenPhone: true };
  }

  // Validar número específico prohibido
  if (phone === '0999999949') {
    return { forbiddenPhone: true };
  }

  return null;
}

@Component({
  selector: 'app-customer-create',
  templateUrl: './customer-create.component.html',
  styleUrls: ['./customer-create.component.css'],
})
export class CustomerCreateComponent implements OnInit {
  accion: any;
  customerForm!: FormGroup;
  btn: any;
  btn2 = false;
  isDesktop!: boolean;

  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public key: string,
    private dialogRef: MatDialogRef<CustomerCreateComponent>,
    private _customerService: CustomerService,
    private _toastService: ToastrService,
    private _ecuadorIdValidatorService: EcuadorIdValidatorService
  ) {
    this.customerForm = this.fb.group({
      nombre: ['', Validators.required],
      apellido: ['', Validators.required],
      cedula: ['', [Validators.required, Validators.minLength(10)]],
      telefono: ['', [Validators.required, Validators.minLength(10), forbiddenPhoneValidator]],
      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.pattern('^[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|aol|icloud|protonmail|zoho|mail|yandex|microsoft|apple|amazon|google|facebook|ibm|oracle|intel|salesforce|twitter|att|verizon|comcast|sbcglobal|btinternet|virginmedia|orange|telefonica|harvard|mit|stanford|ox|cambridge|un|who|redcross)\\.(com|es)$'),
        ],
      ],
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
    this.customerForm.get('cedula')?.disable();
    this.customerForm.get('email')?.disable();
    this.customerForm.get('telefono')?.disable();
    this.customerForm.get('apellido')?.disable();
    this.customerForm.get('nombre')?.disable();
  }

  enabledForm() {
    this.customerForm.get('telefono')?.enable();
    this.customerForm.get('apellido')?.enable();
    this.customerForm.get('nombre')?.enable();
  }

  setValuesForm(data: any) {
    this.customerForm.patchValue(data);
  }

  saveCustomer() {
    if (this.btn === 'Editar') {
      this.btn2 = true;
      this.enabledForm();
      this.btn = 'Actualizar';
    } else {
      this.createCustomer();
    }
  }

  updateCustomer() {
    if (this.customerForm.valid) {
      if (this.customerForm.get('telefono')?.hasError('forbiddenPhone')) {
        this._toastService.error(
          'El número de teléfono no está permitido',
          'Teléfono Inválido',
          {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          }
        );
        return;
      }
      const cedula = this.customerForm.get('cedula')?.value;
      if (this._ecuadorIdValidatorService.validateId(cedula)) {
        this._customerService.updateCustomer(this.customerForm.value, this.key[0]).subscribe(
          (data: any) => {
            this._toastService.success(data.message, 'Cliente Actualizado', {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            });
            this.dialogRef.close('updated');
          },
          (error) => {
            this._toastService.error(
              'Error al actualizar el cliente',
              'Error',
              {
                progressBar: true,
                timeOut: 2000,
                progressAnimation: 'decreasing',
              }
            );
          }
        );
      } else {
        this._toastService.error(
          'La cédula no es válida o no existe',
          'Fomato Incorrecto!',
          {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          }
        );
      }
    }
    else {
      this.customerForm.markAllAsTouched();
    }
  }

  async createCustomer() {
    if (this.customerForm.valid) {
      const telefono = this.customerForm.get('telefono')?.value;
      if (this.customerForm.get('telefono')?.hasError('forbiddenPhone')) {
        this._toastService.error(
          'El número de teléfono no está permitido',
          'Teléfono Inválido',
          {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          }
        );
        return;
      }
      if (this._ecuadorIdValidatorService.validateId(this.customerForm.get('cedula')?.value)) {
        await this._customerService.addCustomer(this.customerForm.value).subscribe(
          (data: any) => {
            this._toastService.success(data.message, 'Cliente Creado', {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            });
            this.dialogRef.close('created');
          },
          (error) => {
            if (error.status === 409) {
              this._toastService.error('Cédula o Email ya registrado', 'Error', {
                progressBar: true,
                timeOut: 2000,
                progressAnimation: 'decreasing',
              });
            } else {
              this._toastService.error('Error al crear el cliente', 'Error', {
                progressBar: true,
                timeOut: 2000,
                progressAnimation: 'decreasing',
              });
            }
          }
        );
      } else {
        this._toastService.error(
          'La cédula no es válida o no existe',
          'Fomato Incorrecto!',
          {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          }
        );
      }
    }
    else {
      this.customerForm.markAllAsTouched();
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
