import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AuthGuard } from './core/guards/auth.guard';

const routes: Routes = [
  {
    path: '',
    redirectTo: 'auth/login',
    pathMatch: 'full'
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./core/routes/auth/auth.module').then((m) => m.AuthModule),
  },
  {
    path: 'owner',
    loadChildren: () =>
      import('./core/routes/owner/owner.module').then((m) => m.OwnerModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'customer',
    loadChildren: () =>
      import('./core/routes/customer/customer.module').then(
        (m) => m.CustomerModule
      ),
    canActivate: [AuthGuard]
  },
  {
    path: 'product',
    loadChildren: () =>
      import('./core/routes/product/product.module').then((m) => m.ProductModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'reservation',
    loadChildren: () =>
      import('./core/routes/reservation/reservation.module').then((m) => m.ReservationModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'order',
    loadChildren: () =>
      import('./core/routes/order/order.module').then((m) => m.OrderModule),
    canActivate: [AuthGuard]
  },
  {
    path: '**',
    redirectTo: 'auth/login'
  }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule],
})
export class AppRoutingModule {}
