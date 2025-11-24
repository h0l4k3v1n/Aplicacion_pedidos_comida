import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CustomerListComponent } from '../../owner/customer/customer-list/customer-list.component';
import { ReservationListComponent } from '../../owner/reservation/reservation-list/reservation-list.component';
import { OrdersComponent } from '../../owner/orders/orders.component';


const routes: Routes = [
  {
    path: '',
    redirectTo: 'orders',
    pathMatch: 'full',
  },
  {
    path: 'orders', component: OrdersComponent
  },
  {
    path: 'reservation',
    loadChildren: () =>
      import('../reservation/reservation.module').then((m) => m.ReservationModule),
  },
  {
    path: '**',
    redirectTo: 'list',
    pathMatch: 'full',
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class CustomerRoutingModule {}
