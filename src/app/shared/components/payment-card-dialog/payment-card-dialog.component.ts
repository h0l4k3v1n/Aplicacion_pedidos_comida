import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { ToastrService } from 'ngx-toastr';
import testCards from '../../../../assets/data/test-cards.json';

@Component({
  selector: 'app-payment-card-dialog',
  templateUrl: './payment-card-dialog.component.html',
  styleUrls: ['./payment-card-dialog.component.css']
})
export class PaymentCardDialogComponent implements OnInit {
  cardForm!: FormGroup;
  loading = false;
  cardBrand: string = '';
  testCards: any[] = testCards;

  constructor(
    private fb: FormBuilder,
    public dialogRef: MatDialogRef<PaymentCardDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { amount: number },
    private _toastService: ToastrService
  ) {}

  ngOnInit(): void {
    this.initForm();
  }

  initForm(): void {
    this.cardForm = this.fb.group({
      cardNumber: ['', [Validators.required, Validators.pattern(/^\d{16}$/)]],
      cardHolder: ['', [Validators.required, Validators.minLength(3)]],
      expiryMonth: ['', [Validators.required, Validators.pattern(/^(0[1-9]|1[0-2])$/)]],
      expiryYear: ['', [Validators.required, Validators.pattern(/^20\d{2}$/)]],
      cvv: ['', [Validators.required, Validators.pattern(/^\d{3,4}$/)]]
    });

    // Detectar tipo de tarjeta al escribir número
    this.cardForm.get('cardNumber')?.valueChanges.subscribe((value: string) => {
      this.detectCardBrand(value);
    });
  }

  detectCardBrand(cardNumber: string): void {
    const cleanNumber = cardNumber.replace(/\s/g, '');
    if (cleanNumber.startsWith('4')) {
      this.cardBrand = 'Visa';
    } else if (cleanNumber.startsWith('5')) {
      this.cardBrand = 'Mastercard';
    } else if (cleanNumber.startsWith('3')) {
      this.cardBrand = 'American Express';
    } else {
      this.cardBrand = '';
    }
  }

  formatCardNumber(event: any): void {
    let value = event.target.value.replace(/\s/g, '');
    let formattedValue = value.match(/.{1,4}/g)?.join(' ') || value;
    this.cardForm.patchValue({ cardNumber: formattedValue }, { emitEvent: false });
  }

  onSubmit(): void {
    if (this.cardForm.invalid) {
      Object.keys(this.cardForm.controls).forEach(key => {
        this.cardForm.get(key)?.markAsTouched();
      });
      this._toastService.warning('Por favor completa todos los campos correctamente', 'Formulario Incompleto');
      return;
    }

    this.loading = true;
    const formValue = this.cardForm.value;
    const cleanCardNumber = formValue.cardNumber.replace(/\s/g, '');

    // Simular procesamiento de pago
    setTimeout(() => {
      const testCard = this.testCards.find(card => card.number === cleanCardNumber);

      if (!testCard) {
        this.loading = false;
        this._toastService.error('Tarjeta no válida o no soportada', 'Error de Pago', {
          progressBar: true,
          timeOut: 3000
        });
        return;
      }

      // Validar datos adicionales
      if (
        testCard.cardHolder.toUpperCase() !== formValue.cardHolder.toUpperCase() ||
        testCard.expiryMonth !== formValue.expiryMonth ||
        testCard.expiryYear !== formValue.expiryYear ||
        testCard.cvv !== formValue.cvv
      ) {
        this.loading = false;
        this._toastService.error('Los datos de la tarjeta no coinciden', 'Error de Validación', {
          progressBar: true,
          timeOut: 3000
        });
        return;
      }

      if (!testCard.success) {
        this.loading = false;
        this._toastService.error(
          testCard.errorMessage || 'Transacción rechazada',
          'Pago Rechazado',
          {
            progressBar: true,
            timeOut: 3000
          }
        );
        return;
      }

      // Pago exitoso
      this.loading = false;
      this._toastService.success('Pago procesado correctamente', 'Pago Exitoso', {
        progressBar: true,
        timeOut: 2000,
        progressAnimation: 'increasing'
      });

      this.dialogRef.close({
        success: true,
        transactionId: `TXN-${Date.now()}`,
        cardBrand: testCard.brand,
        lastFourDigits: cleanCardNumber.slice(-4)
      });
    }, 2000); // Simular delay de procesamiento
  }

  onCancel(): void {
    this.dialogRef.close({ success: false });
  }

  // Ayuda visual para pruebas
  showTestCards(): void {
    let message = '📋 Tarjetas de Prueba:\n\n';
    this.testCards.forEach((card, index) => {
      message += `${index + 1}. ${card.brand} - ${card.number}\n`;
      message += `   Titular: ${card.cardHolder}\n`;
      message += `   Exp: ${card.expiryMonth}/${card.expiryYear} CVV: ${card.cvv}\n`;
      message += `   Estado: ${card.success ? '✅ Aprobada' : '❌ Rechazada'}\n\n`;
    });
    alert(message);
  }
}
