import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SharedModule } from 'src/app/shared/shared.module';
import { DashboardComponent } from '../../owner/dashboard/dashboard.component';
import { OrdersComponent } from '../../owner/orders/orders.component';
import { OrderCreateDialogComponent } from '../../owner/orders/order-create-dialog/order-create-dialog.component';
import { ReportsComponent } from '../../owner/reports/reports.component';
import { PromotionListComponent } from '../../owner/promotion/promotion-list/promotion-list.component';
import { PromotionCreateDialogComponent } from '../../owner/promotion/promotion-create-dialog/promotion-create-dialog.component';
import { OrderTrakingComponent } from '../../owner/order-traking/order-traking/order-traking.component';
import { OrderDetailDialogComponent } from '../../owner/order-traking/order-detail-dialog/order-detail-dialog.component';
import { OrderStatusDialogComponent } from '../../owner/orders/order-status-dialog/order-status-dialog.component';
import { OwnerRoutingModule } from './owner-routing.module';

@NgModule({
  declarations: [
    DashboardComponent,
    OrdersComponent,
    OrderTrakingComponent,
    OrderCreateDialogComponent,
    OrderDetailDialogComponent,
    OrderStatusDialogComponent,
    ReportsComponent,
    PromotionListComponent,
    PromotionCreateDialogComponent,
  ],

  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    OwnerRoutingModule,
    SharedModule,
  ],
})
export class OwnerModule {}
