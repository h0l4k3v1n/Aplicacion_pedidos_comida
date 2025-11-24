import { Component, Inject, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import { CustomerService } from 'src/app/core/services/customer/customer.service';
import { ReservationService } from 'src/app/core/services/reservation/reservation.service';
import { PdfGeneratorService } from 'src/app/core/services/pdf/pdf-generator.service';
import { WhatsappService } from 'src/app/core/services/whatsapp/whatsapp.service';
import { EcuadorIdValidatorService } from 'src/app/shared/ecuador-id-validator/ecuador-id-validator.service';
import { AuthService } from 'src/app/core/services/auth/auth.service';

@Component({
  selector: 'app-reservation-create-dialog',
  templateUrl: './reservation-create-dialog.component.html',
  styleUrls: ['./reservation-create-dialog.component.css'],
})
export class ReservationCreateDialogComponent implements OnInit {
  accion: any;
  reservationForm!: FormGroup;
  btn: any;
  btn2 = false;
  isDesktop!: boolean;
  listCustomers: any[] = [];
  filteredCustomers: any[] = [];
  selectedCustomer: any = null;
  searchText: string = '';
  showDropdown: boolean = false;
  isOwnerOrAdmin: boolean = false;
  currentUserId: string = '';
  availableStates: { value: string; label: string }[] = [];
  minDate: string = '';

  constructor(
    private fb: FormBuilder,
    @Inject(MAT_DIALOG_DATA) public key: string,
    private dialogRef: MatDialogRef<ReservationCreateDialogComponent>,
    private _reservationService: ReservationService,
    private _customerService: CustomerService,
    private _pdfGenerator: PdfGeneratorService,
    private _whatsappService: WhatsappService,
    private _toastService: ToastrService,
    private _ecuadorIdValidatorService: EcuadorIdValidatorService,
    private _authService: AuthService
  ) {
    this.reservationForm = this.fb.group({
      usuario_id: ['', Validators.required],
      nombre_contacto: ['', Validators.required],
      fecha_reserva: ['', Validators.required],
      hora_reserva: ['', Validators.required],
      numero_personas: ['', [Validators.required, Validators.min(1)]],
      telefono_contacto: ['', [Validators.required, Validators.minLength(10)]],
      email_contacto: [''],
      estado: ['PENDIENTE', Validators.required],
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
    this.checkUserRole();
    this.setMinDate();

    if (this.isOwnerOrAdmin) {
      this.customersAll();
    }
  }

  setMinDate(): void {
    // Obtener fecha actual en zona horaria de Ecuador
    const ecuadorDate = new Date().toLocaleDateString('en-CA', {
      timeZone: 'America/Guayaquil'
    });
    this.minDate = ecuadorDate; // Formato YYYY-MM-DD
  }

  customersAll() {
    this._customerService.getAllCustomers().subscribe({
      next: (response) => {
        this.listCustomers = response.data.filter(
          (user: any) => user.rol === 'CUSTOMER' || user.rol === 'customer'
        );
        this.filteredCustomers = [...this.listCustomers];
      },
      error: (error) => {
        console.error('Error fetching customers:', error);
      },
    });
  }
  onResize(event: Event): void {
    this.checkDeviceType();
  }

  private checkDeviceType(): void {
    this.isDesktop = window.innerWidth > 768;
  }

  checkUserRole(): void {
    this._authService.getUser().subscribe({
      next: (userStr) => {
        if (userStr) {
          const user = JSON.parse(userStr);
          const userRole = user.rol?.toUpperCase() || '';
          this.isOwnerOrAdmin = userRole === 'OWNER' || userRole === 'ADMIN';
          this.currentUserId = user.id || '';

          // Configurar estados disponibles según el rol
          if (this.isOwnerOrAdmin) {
            // OWNER y ADMIN pueden ver todos los estados
            this.availableStates = [
              { value: 'PENDIENTE', label: 'Pendiente' },
              { value: 'CONFIRMADA', label: 'Confirmada' },
              { value: 'EN_USO', label: 'En Uso' },
              { value: 'COMPLETADA', label: 'Completada' },
              { value: 'NO_ASISTIO', label: 'No Asistió' },
              { value: 'CANCELADA', label: 'Cancelada' }
            ];
          } else {
            // CUSTOMER solo puede ver 3 estados
            this.availableStates = [
              { value: 'PENDIENTE', label: 'Pendiente' },
              { value: 'CONFIRMADA', label: 'Confirmada' },
              { value: 'CANCELADA', label: 'Cancelada' }
            ];
          }

          // Si no es OWNER/ADMIN, usar el ID del usuario actual y llenar datos
          if (!this.isOwnerOrAdmin && this.currentUserId) {
            this.reservationForm.patchValue({
              usuario_id: this.currentUserId,
              nombre_contacto: `${user.nombre || ''} ${user.apellido || ''}`.trim(),
              telefono_contacto: user.telefono || '',
              email_contacto: user.email || ''
            });
          }
        }
      },
      error: (error) => {
        console.error('Error al obtener usuario:', error);
      }
    });
  }

  onSearchChange(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      this.filteredCustomers = [...this.listCustomers];
      return;
    }

    const searchLower = this.searchText.toLowerCase().trim();
    this.filteredCustomers = this.listCustomers.filter((cliente: any) => {
      const cedula = (cliente.cedula || '').toLowerCase();
      const nombre = (cliente.nombre || '').toLowerCase();
      const apellido = (cliente.apellido || '').toLowerCase();
      const fullName = `${nombre} ${apellido}`;

      return cedula.includes(searchLower) ||
             nombre.includes(searchLower) ||
             apellido.includes(searchLower) ||
             fullName.includes(searchLower);
    });
  }

  selectCustomer(customer: any): void {
    this.selectedCustomer = customer;
    this.searchText = `${customer.nombre} ${customer.apellido} - ${customer.cedula}`;
    this.showDropdown = false;

    this.reservationForm.patchValue({
      usuario_id: customer.id,
      nombre_contacto: `${customer.nombre} ${customer.apellido}`,
      telefono_contacto: customer.telefono,
      email_contacto: customer.email,
    });
  }

  clearCustomer(): void {
    this.selectedCustomer = null;
    this.searchText = '';
    this.filteredCustomers = [...this.listCustomers];
    this.clearCustomerData();
  }

  clearCustomerData(): void {
    this.selectedCustomer = null;
    this.reservationForm.patchValue({
      usuario_id: '',
      nombre_contacto: '',
      telefono_contacto: '',
      email_contacto: '',
    });
  }

  disabledForm() {
    this.reservationForm.get('email_contacto')?.disable();
    this.reservationForm.get('telefono_contacto')?.disable();
    this.reservationForm.get('numero_personas')?.disable();
    this.reservationForm.get('hora_reserva')?.disable();
    this.reservationForm.get('fecha_reserva')?.disable();
    this.reservationForm.get('nombre_contacto')?.disable();
    this.reservationForm.get('estado')?.disable();
  }

  enabledForm() {
    this.reservationForm.get('estado')?.enable();
  }

  setValuesForm(data: any) {
    this.reservationForm.get('nombre_contacto')?.setValue(data.nombre_contacto);
    this.reservationForm.get('fecha_reserva')?.setValue(data.fecha_reserva);
    this.reservationForm.get('hora_reserva')?.setValue(data.hora_reserva);
    this.reservationForm.get('numero_personas')?.setValue(data.numero_personas);
    this.reservationForm
      .get('telefono_contacto')
      ?.setValue(data.telefono_contacto);
    this.reservationForm.get('email_contacto')?.setValue(data.email_contacto);
    this.reservationForm.get('estado')?.setValue(data.estado);
  }

  saveReservation() {
    if (this.btn === 'Editar') {
      this.btn2 = true;
      this.enabledForm();
      this.btn = 'Actualizar';
    } else {
      this.createReservation();
    }
  }

  updateReservation() {
    if (this.reservationForm.valid) {
      // Obtener el ID de la reserva y el nuevo estado
      const reservationId = this.key[0];
      const newEstado = this.reservationForm.get('estado')?.value;

      this._reservationService.updateReservation(reservationId, newEstado).subscribe({
        next: (data: any) => {
          this.dialogRef.close('updated');
        },
        error: (error) => {
          this._toastService.error(
            error.error?.message || 'Error al actualizar la reserva',
            'Error',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            }
          );
        },
      });
    } else {
      this.reservationForm.markAllAsTouched();
    }
  }
  onCancel(): void {
    this.dialogRef.close();
  }

  async createReservation() {
    if (this.reservationForm.valid) {
      // Validar límite de reservas si está configurado y si es OWNER/ADMIN
      if (this.isOwnerOrAdmin) {
        const maxLimit = localStorage.getItem('maxReservationsPerDay');
        if (maxLimit) {
          const selectedDate = this.reservationForm.get('fecha_reserva')?.value;
          const today = new Date().toISOString().split('T')[0];

          // Solo validar si la fecha seleccionada es hoy
          if (selectedDate === today) {
            // Obtener todas las reservas del día actual
            this._reservationService.getAllReservation().subscribe({
              next: (response) => {
                const todayReservations = response.data.reservations.filter((reservation: any) => {
                  return reservation.fecha_reserva === today;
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

                // Si no se alcanzó el límite, proceder con la creación
                this.proceedWithReservationCreation();
              },
              error: (error) => {
                console.error('Error al verificar reservas:', error);
                // Si hay error al verificar, permitir la creación
                this.proceedWithReservationCreation();
              }
            });
            return; // Importante: salir aquí para esperar la respuesta asíncrona
          }
        }
      }

      // Si no es OWNER/ADMIN o no hay límite configurado o no es hoy, crear directamente
      this.proceedWithReservationCreation();
    } else {
      this.reservationForm.markAllAsTouched();
      this._toastService.warning(
        'Por favor complete todos los campos requeridos',
        'Formulario Incompleto',
        {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        }
      );
    }
  }

  private proceedWithReservationCreation() {
    let usuarioId = this.reservationForm.get('usuario_id')?.value;

    if (!this.isOwnerOrAdmin && this.currentUserId) {
      usuarioId = this.currentUserId;
    }

    const reservationData = {
      usuario_id: usuarioId,
      estado: this.reservationForm.get('estado')?.value,
      fecha_reserva: this.reservationForm.get('fecha_reserva')?.value,
      hora_reserva: this.reservationForm.get('hora_reserva')?.value,
      numero_personas: parseInt(this.reservationForm.get('numero_personas')?.value),
      nombre_contacto: this.reservationForm.get('nombre_contacto')?.value,
      telefono_contacto: this.reservationForm.get('telefono_contacto')?.value,
    };

    this._reservationService.addReservation(reservationData).subscribe({
      next: (data: any) => {
        const reservationDataForPDF = {
          cedula: this.selectedCustomer?.cedula || '',
          nombre_contacto: reservationData.nombre_contacto,
          telefono_contacto: reservationData.telefono_contacto,
          email_contacto: this.selectedCustomer?.email || '',
          fecha_registro: new Date(),
          fecha_reserva: reservationData.fecha_reserva,
          hora_reserva: reservationData.hora_reserva,
          numero_personas: reservationData.numero_personas,
          estado: reservationData.estado,
        };

        this._pdfGenerator.generateReservationPDF(reservationDataForPDF);

        if (data.success && data.data) {
          const whatsappData = {
            phoneNumber: reservationData.telefono_contacto,
            reservationNumber: data.data.numero_reserva,
            date: data.data.fecha_reserva,
            time: data.data.hora_reserva
          };

          this._whatsappService.sendReservationConfirmation(whatsappData).subscribe({
            next: (whatsappResponse: any) => {
              this._toastService.success(
                data.message + ' - PDF generado y confirmación enviada por WhatsApp',
                'Reserva Creada',
                {
                  progressBar: true,
                  timeOut: 3000,
                  progressAnimation: 'decreasing',
                }
              );
            },
            error: (whatsappError: any) => {
              console.error('Error al enviar WhatsApp:', whatsappError);
              this._toastService.warning(
                data.message + ' - PDF generado, pero no se pudo enviar la confirmación por WhatsApp',
                'Reserva Creada',
                {
                  progressBar: true,
                  timeOut: 3000,
                  progressAnimation: 'decreasing',
                }
              );
            }
          });
        } else {
          this._toastService.success(
            data.message + ' - PDF generado',
            'Reserva Creada',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            }
          );
        }

        this.dialogRef.close('created');
      },
      error: (error) => {
        if (error.status === 409) {
          this._toastService.error(
            'Ya existe una reserva para este cliente en esta fecha y hora',
            'Error',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            }
          );
        } else {
          this._toastService.error(
            error.error?.message || 'Error al crear la reserva',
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
  }
}
