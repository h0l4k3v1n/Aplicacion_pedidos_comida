import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { ToastrService } from 'ngx-toastr';
import { UserService } from '../../../services/user/user.service';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
  selector: 'app-recoverypassword',
  templateUrl: './recoverypassword.component.html',
  styleUrls: ['./recoverypassword.component.css']
})
export class RecoverypasswordComponent {
  loading = false;
  recoveryForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private _router: Router,
    private _toastr: ToastrService,
    private _userService: UserService
  ) {
    this.recoveryForm = this.fb.group({
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.pattern('^[A-Za-z0-9._%+-]+@((gmail|yahoo|outlook|hotmail|aol|icloud|protonmail|zoho|mail|yandex|microsoft|apple|amazon|google|facebook|ibm|oracle|intel|salesforce|twitter|att|verizon|comcast|sbcglobal|btinternet|virginmedia|orange|telefonica|harvard|mit|stanford|ox|cambridge|un|who|redcross)\\.(com|es)$')
      ]],
    })
  }

  sendToEmailPassword(){
    this.loading = true;
    if(this.recoveryForm.valid){
      const email = this.recoveryForm.get('email')?.value;
      this._userService.sendToEmailPassword(email).subscribe({
        next: (response) => {
          this._toastr.success(response.message, "InvenPci", {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: "decreasing",
          });
          this.loading = false;
        }, error: (error: HttpErrorResponse) => {
          this._toastr.error(error.error.error, error.error.message, {
            progressBar: true,
            timeOut: 2000,
            progressAnimation: "decreasing",
          });
          this.loading = false;
        }
      });
    }
    else{
      this._toastr.error('Por favor, ingrese un correo válido', 'Error', {
        progressBar: true,
        timeOut: 2000,
        progressAnimation: 'decreasing',
      });
      this.loading = false;
    }
  }

  goToLogin(){
    this._router.navigate(['/']);
  }


}
