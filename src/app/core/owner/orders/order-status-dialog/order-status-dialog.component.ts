import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { OrderService } from 'src/app/core/services/order/order.service';
import { WhatsappService } from 'src/app/core/services/whatsapp/whatsapp.service';
import { ToastrService } from 'ngx-toastr';
import { forkJoin } from 'rxjs';

@Component({
  selector: 'app-order-status-dialog',
  templateUrl: './order-status-dialog.component.html',
  styleUrls: ['./order-status-dialog.component.css']
})
export class OrderStatusDialogComponent implements OnInit {
  statusForm!: FormGroup;
  loading = false;
  order: any;
  orderId: number;
  currentStatus: string;

  estados = [
    { value: 'PENDIENTE', label: 'Pendiente', icon: 'fa-clock', color: '#f59e0b' },
    { value: 'CONFIRMADO', label: 'Confirmado', icon: 'fa-check-circle', color: '#3b82f6' },
    { value: 'PREPARANDO', label: 'Preparando', icon: 'fa-fire-burner', color: '#8b5cf6' },
    { value: 'ENVIADO', label: 'Enviado', icon: 'fa-truck', color: '#06b6d4' },
    { value: 'ENTREGADO', label: 'Entregado', icon: 'fa-circle-check', color: '#10b981' },
    { value: 'CANCELADO', label: 'Cancelado', icon: 'fa-ban', color: '#ef4444' }
  ];

  constructor(
    public dialogRef: MatDialogRef<OrderStatusDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private _orderService: OrderService,
    private _whatsappService: WhatsappService,
    private _toastService: ToastrService
  ) {
    this.order = data.order;
    this.orderId = data.order.id;
    this.currentStatus = data.order.estado;
  }

  ngOnInit(): void {
    this.statusForm = this.fb.group({
      estado: [this.currentStatus, Validators.required],
      notas: ['']
    });
  }

  getEstadoInfo(estado: string) {
    return this.estados.find(e => e.value === estado) || this.estados[0];
  }

  onSubmit(): void {
    if (this.statusForm.invalid) {
      this._toastService.warning('Por favor selecciona un estado', 'Formulario Incompleto');
      return;
    }
    this.loading = true;
    const formValue = this.statusForm.value;

    this._orderService.updateOrderStatus(this.orderId, formValue.estado, formValue.notas || undefined).subscribe({
      next: (response) => {
        this.sendWhatsAppNotification(formValue.estado);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error al actualizar estado:', error);
        this._toastService.error(
          error.error?.message || 'Error al actualizar el estado del pedido',
          'Error',
          {
            progressBar: true,
            timeOut: 3000,
            progressAnimation: 'decreasing'
          }
        );
      }
    });
  }

  private sendWhatsAppNotification(newStatus: string): void {
    const phoneNumber = this.order.usuario?.telefono || this.order.telefono;
    if (!phoneNumber) {
      this.loading = false;
      this._toastService.success('Estado actualizado exitosamente', 'Éxito', {
        progressBar: true,
        timeOut: 2000,
        progressAnimation: 'increasing'
      });
      this._toastService.warning('No se pudo enviar notificación: teléfono no disponible', 'Advertencia', {
        progressBar: true,
        timeOut: 3000
      });
      this.dialogRef.close('updated');
      return;
    }
    this._whatsappService.sendOrderStatusUpdate({
      phoneNumber: phoneNumber,
      orderNumber: this.order.numero_orden,
      status: newStatus
    }).subscribe({
      next: (whatsappResponse) => {
        this.loading = false;
        this._toastService.success('Estado actualizado y notificación enviada', 'Éxito', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'increasing'
        });
        this.dialogRef.close('updated');
      },
      error: (whatsappError) => {
        this.loading = false;
        console.warn('Error al enviar WhatsApp, pero estado actualizado:', whatsappError);
        this._toastService.success('Estado actualizado exitosamente', 'Éxito', {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'increasing'
        });
        this._toastService.warning('No se pudo enviar la notificación por WhatsApp', 'Advertencia', {
          progressBar: true,
          timeOut: 3000
        });
        this.dialogRef.close('updated');
      }
    });
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
