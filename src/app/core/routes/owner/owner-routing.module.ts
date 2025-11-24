  import { NgModule } from '@angular/core';
  import { RouterModule, Routes } from '@angular/router';
  import { DashboardComponent } from '../../owner/dashboard/dashboard.component';
  import { OrdersComponent } from '../../owner/orders/orders.component';
  import { OrderTrakingComponent } from '../../owner/order-traking/order-traking/order-traking.component';
  import { ReportsComponent } from '../../owner/reports/reports.component';
  import { CustomerListComponent } from '../../owner/customer/customer-list/customer-list.component';
  import { PromotionListComponent } from '../../owner/promotion/promotion-list/promotion-list.component';
  import { OrderDetailDialogComponent } from '../../owner/order-traking/order-detail-dialog/order-detail-dialog.component';
import { ProductListComponent } from '../../owner/product/product-list/product-list.component';


  const routes: Routes = [
    {
      path: '',
      redirectTo: 'dashboard',
      pathMatch: 'full',
    },
    {
      path: 'seguimiento',
      component: OrderTrakingComponent,
    },
    {
      path: 'dashboard',
      component: DashboardComponent,
    },
    {
      path: 'orders',
      component: OrdersComponent,
    },
    {
      path: 'orderDetail/:id',
      component: OrderDetailDialogComponent,
    },
    {
      path: 'reports',
      component: ReportsComponent,
    },
    {
      path: 'customer',
      component: CustomerListComponent,
    },
    {
      path: 'promotion',
      component: PromotionListComponent,
    },
    {
      path: 'product',
      component: ProductListComponent,
    },
    {
      path: 'category',
      loadChildren: () =>
        import('../category/category.module').then(
          (m) => m.CategoryModule
        ),
    },
    {
      path: 'reservation',
      loadChildren: () =>
        import('../reservation/reservation.module').then(
          (m) => m.ReservationModule
        ),
    },
    {
      path: '**',
      redirectTo: 'dashboard',
      pathMatch: 'full',
    },
  ];

  @NgModule({
    imports: [RouterModule.forChild(routes)],
    exports: [RouterModule],
  })
  export class OwnerRoutingModule {}
