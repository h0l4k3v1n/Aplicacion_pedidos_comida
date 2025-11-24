import { Component, OnDestroy } from '@angular/core';
import {
  AbstractControl,
  FormGroup,
  FormBuilder,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs/internal/Subscription';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../../../services/auth/auth.service';
import { HttpErrorResponse } from '@angular/common/http';
import { jwtDecode } from 'jwt-decode';

function domainValidator(domains: string[]): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    if (!control.value) {
      return null;
    }

    const email = control.value;
    const isValidDomain = domains.some((domain) =>
      email.endsWith(`@${domain}`)
    );

    return isValidDomain ? null : { invalidDomain: true };
  };
}

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css'],
})
export class LoginComponent implements OnDestroy {
  loginForm: FormGroup;
  loading = false;
  subscriptionUser: Subscription = new Subscription();
  subscriptionLogin: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _toastr: ToastrService,
    private _loginService: AuthService
  ) {
    this.loginForm = this.fb.group({
      email: [
        '',
        [
          Validators.required,
          domainValidator([
            'gmail.com',
            'outlook.com',
            'hotmail.com',
            'eloriginal.com',
            'icloud.com',
            'zoho.com',
            'yahoo.com',
            'aol.com',
            'protonmail.com',
            'mail.com',
            'yandex.com',
            'microsoft.com',
            'apple.com',
            'amazon.com',
            'google.com',
            'facebook.com',
            'ibm.com',
            'oracle.com',
            'intel.com',
            'salesforce.com',
            'twitter.com',
            'att.com',
            'verizon.com',
            'comcast.com',
            'sbcglobal.com',
            'btinternet.com',
            'virginmedia.com',
            'orange.com',
            'telefonica.com',
            'harvard.com',
            'mit.com',
            'stanford.com',
            'ox.com',
            'cambridge.com',
            'un.com',
            'who.com',
            'redcross.com',
          ]),
        ],
      ],
      password: ['', [Validators.required, Validators.minLength(8)]],
    });
  }
  ngOnDestroy(): void {
    this.subscriptionLogin.unsubscribe();
    this.subscriptionUser.unsubscribe();
  }

  login() {
    this.loading = true;
    if (this.loginForm.valid) {
      const email = this.loginForm.get('email')?.value;
      const password = this.loginForm.get('password')?.value;

      setTimeout(() => {
        try {
          this.subscriptionLogin = this._loginService
            .login(email, password)
            .subscribe({
              next: (response) => {
                this._toastr.success('Ingreso exitoso!', 'El Original', {
                  progressBar: true,
                  timeOut: 2000,
                  progressAnimation: 'decreasing',
                });
                this._loginService.saveToken(response.data.accessToken);
                this.sendUserDataLocalStorage(response.data.user);

                if (response.data.user.rol === 'OWNER') {
                  this._router.navigate(["/owner"]);
                } else {
                  this._router.navigate(["/customer"]);
                }
              },
              error: (error: HttpErrorResponse) => {
                if (error.status === 0) {
                  this._toastr.error(
                    'No se pudo conectar con el servidor',
                    'Error!',
                    {
                      progressBar: true,
                      timeOut: 2000,
                      progressAnimation: 'decreasing',
                    }
                  );
                  this.loading = false;
                } else {
                  this._toastr.error('Error en el Login!', 'Error!', {
                    progressBar: true,
                    timeOut: 2000,
                    progressAnimation: 'decreasing',
                  });
                  this.loading = false;
                }
              },
            });
        } catch (error) {
        }
      }, 2000);
    } else {
      this.loading = false;
    }
  }

  async sendUserDataLocalStorage(data: any): Promise<void> {
    try {
      const token = this._loginService.getToken();
      if (token) {
        const decoded: any = jwtDecode(token);
        const userRole = decoded.rol;
        const user = {
          ...data,
          rol: userRole,
        };
        this._loginService.saveUser(JSON.stringify(user));
      } else {
        throw new Error('Token not found');
      }
    } catch (error) {
      console.error('Error processing user data:', error);
    }
  }
}
