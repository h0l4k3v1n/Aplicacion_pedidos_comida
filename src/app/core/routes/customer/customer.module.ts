import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CustomerRoutingModule } from './customer-routing.module';
import { CustomerCreateComponent } from '../../owner/customer/customer-create/customer-create.component';
import { CustomerListComponent } from '../../owner/customer/customer-list/customer-list.component';
import { SharedModule } from 'src/app/shared/shared.module';

@NgModule({
  declarations: [
    CustomerCreateComponent,
    CustomerListComponent
  ],
  imports: [
    CommonModule,
    CustomerRoutingModule,
    SharedModule,
  ],
})
export class CustomerModule {}
