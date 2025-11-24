import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-reservation-settings-dialog',
  templateUrl: './reservation-settings-dialog.component.html',
  styleUrls: ['./reservation-settings-dialog.component.css']
})
export class ReservationSettingsDialogComponent implements OnInit {
  settingsForm!: FormGroup;
  currentLimit: number = 0;

  constructor(
    private fb: FormBuilder,
    private dialogRef: MatDialogRef<ReservationSettingsDialogComponent>,
    private toastr: ToastrService
  ) {
    this.settingsForm = this.fb.group({
      maxReservationsPerDay: ['', [Validators.required, Validators.min(1), Validators.max(1000)]]
    });
  }

  ngOnInit(): void {
    this.loadCurrentSettings();
  }

  loadCurrentSettings(): void {
    const savedLimit = localStorage.getItem('maxReservationsPerDay');
    if (savedLimit) {
      this.currentLimit = parseInt(savedLimit, 10);
      this.settingsForm.patchValue({
        maxReservationsPerDay: this.currentLimit
      });
    }
  }

  saveSettings(): void {
    if (this.settingsForm.valid) {
      const maxReservations = this.settingsForm.get('maxReservationsPerDay')?.value;
      localStorage.setItem('maxReservationsPerDay', maxReservations.toString());

      this.toastr.success(
        `Límite establecido en ${maxReservations} reservas por día`,
        'Configuración Guardada',
        {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        }
      );

      this.dialogRef.close('saved');
    } else {
      this.settingsForm.markAllAsTouched();
      this.toastr.error(
        'Por favor ingrese un valor válido',
        'Error',
        {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        }
      );
    }
  }

  onCancel(): void {
    this.dialogRef.close();
  }
}
