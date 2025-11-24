import { NgModule } from '@angular/core';

import { ProductRoutingModule } from './product-routing.module';
import { ProductListComponent } from '../../owner/product/product-list/product-list.component';
import { ProductCreateDialogComponent } from '../../owner/product/product-create-dialog/product-create-dialog.component';
import { SharedModule } from './../../../shared/shared.module';

@NgModule({
  declarations: [
    ProductListComponent,
    ProductCreateDialogComponent
  ],
  imports: [
    ProductRoutingModule,
    SharedModule,
  ],
})
export class ProductModule {}
