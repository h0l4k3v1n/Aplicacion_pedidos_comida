import { NgModule } from '@angular/core';

import { CategoryRoutingModule } from './category-routing.module';
import { CategoryListComponent } from '../../owner/category/category-list/category-list.component';
import { CategoryCreateDialogComponent } from '../../owner/category/category-create-dialog/category-create-dialog.component';
import { SharedModule } from './../../../shared/shared.module';

@NgModule({
  declarations: [
    CategoryListComponent,
    CategoryCreateDialogComponent
  ],
  imports: [
    CategoryRoutingModule,
    SharedModule,
  ],
})
export class CategoryModule {}
