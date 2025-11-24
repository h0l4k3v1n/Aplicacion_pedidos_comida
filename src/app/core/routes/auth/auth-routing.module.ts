import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { LoginComponent } from '../../auth/auth/login/login.component';
import { RecoverypasswordComponent } from '../../auth/auth/recoverypassword/recoverypassword.component';
import { RegisterComponent } from '../../auth/auth/register/register.component';

const routes: Routes = [
  { 
    path: '', redirectTo: 'login', pathMatch: 'full' 
  },
  { 
    path: 'login', component: LoginComponent 
  },
  {
    path: 'recovery', component: RecoverypasswordComponent
  },
  {
    path: 'register', component: RegisterComponent
  },
  {
    path: '**', redirectTo: 'login'
  }

];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AuthRoutingModule { }
