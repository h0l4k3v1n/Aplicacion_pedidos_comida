import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ReservationListComponent } from '../../owner/reservation/reservation-list/reservation-list.component';

const routes: Routes = [
  {
      path: '',
      redirectTo: 'list',
      pathMatch: 'full',
    },
    {
      path: 'list',
      component: ReservationListComponent,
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
export class ReservationRoutingModule { }
