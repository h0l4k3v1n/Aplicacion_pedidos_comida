import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AuthRoutingModule } from './auth-routing.module';

import { LoginComponent } from '../../auth/auth/login/login.component';
import { RecoverypasswordComponent } from '../../auth/auth/recoverypassword/recoverypassword.component';
import { RegisterComponent } from '../../auth/auth/register/register.component';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';


@NgModule({
  declarations: [
    LoginComponent,
    RecoverypasswordComponent,
    RegisterComponent
  ],
  imports: [
    AuthRoutingModule,
    SharedModule,
  ]
})
export class AuthModule { }
