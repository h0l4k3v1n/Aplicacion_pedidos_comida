import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../services/auth/auth.service';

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
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.css'],
})
export class RegisterComponent {
  loading = false;
  registerForm: FormGroup;
  showPassword = false;
  showConfirmPassword = false;
  form: any;
  group: any;

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private toastr: ToastrService,
    private authService: AuthService
  ) {
    this.registerForm = this.fb.group(
      {
        cedula: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
        firstName: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern('^[a-zA-ZÀ-ÿ\\s]{3,15}$'),
          ],
        ],
        lastName: [
          '',
          [
            Validators.required,
            Validators.minLength(3),
            Validators.pattern('^[a-zA-ZÀ-ÿ\\s]{3,15}$'),
          ],
        ],
        email: [
          '',
          [
            Validators.required,
            Validators.email,
            Validators.pattern('^[A-Za-z0-9._%+-]+@(gmail|yahoo|outlook|hotmail|aol|icloud|protonmail|zoho|mail|yandex|microsoft|apple|amazon|google|facebook|ibm|oracle|intel|salesforce|twitter|att|verizon|comcast|sbcglobal|btinternet|virginmedia|orange|telefonica|harvard|mit|stanford|ox|cambridge|un|who|redcross)\\.(com|es)$'),
          ],
        ],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', [Validators.required, Validators.minLength(8)]],
        phone: ['', [Validators.required, Validators.pattern('^[0-9]{10}$'), forbiddenPhoneValidator]],
        dateOfBirth: ['', [Validators.required]],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  passwordMatchValidator(group: FormGroup) {
    const password = group.get('password')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  togglePasswordVisibility() {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility() {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit() {
    if (this.registerForm.invalid) {
      this.markFormGroupTouched(this.registerForm);

      // Mensaje específico para teléfono prohibido
      if (this.registerForm.get('phone')?.hasError('forbiddenPhone')) {
        this.toastr.error(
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

      this.toastr.error(
        'Por favor, completa todos los campos correctamente',
        'Error',
        {
          progressBar: true,
          timeOut: 2000,
          progressAnimation: 'decreasing',
        }
      );
      return;
    }

    this.loading = true;

    // Preparar datos para el backend según el schema de la API
    const registerData = {
      cedula: this.registerForm.get('cedula')?.value,
      firstName: this.registerForm.get('firstName')?.value,
      lastName: this.registerForm.get('lastName')?.value,
      email: this.registerForm.get('email')?.value,
      password: this.registerForm.get('password')?.value,
      phone: this.registerForm.get('phone')?.value || undefined,
      birthDate: this.registerForm.get('dateOfBirth')?.value || undefined,
    };

    this.authService.register(registerData).subscribe({
      next: (response: any) => {
        // Guardar token y usuario si vienen en la respuesta
        if (response.success && response.data) {
          if (response.data.token) {
            this.authService.saveToken(response.data.token);
          }
          if (response.data.user) {
            this.authService.saveUser(JSON.stringify(response.data.user));
          }
        }

        this.toastr.success(
          response.message || 'Cuenta creada exitosamente',
          '¡Registro Exitoso!',
          {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: 'decreasing',
          }
        );

        setTimeout(() => {
          this.router.navigate(['/']);
        }, 2000);

        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error en registro:', error);

        let errorMessage = 'Error al crear la cuenta';

        if (error.status === 409) {
          errorMessage = 'El email o cédula ya están registrados';
        } else if (error.status === 400) {
          errorMessage = error.error?.message || 'Datos inválidos. Verifica la información';
        } else if (error.error?.message) {
          errorMessage = error.error.message;
        }

        this.toastr.error(errorMessage, 'Error', {
          progressBar: true,
          timeOut: 3000,
          progressAnimation: 'decreasing',
        });

        this.loading = false;
      },
    });
  }

  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  goToLogin() {
    this.router.navigate(['/']);
  }
}
