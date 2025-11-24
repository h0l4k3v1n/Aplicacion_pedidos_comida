import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReservationRoutingModule } from './reservation-routing.module';
import { SharedModule } from 'src/app/shared/shared.module';
import { ReservationListComponent } from '../../owner/reservation/reservation-list/reservation-list.component';
import { ReservationCreateDialogComponent } from '../../owner/reservation/reservation-create-dialog/reservation-create-dialog.component';
import { ReservationSettingsDialogComponent } from '../../owner/reservation/reservation-settings-dialog/reservation-settings-dialog.component';


@NgModule({
  declarations: [
    ReservationListComponent,
    ReservationCreateDialogComponent,
    ReservationSettingsDialogComponent
  ],
  imports: [
    CommonModule,
    ReservationRoutingModule,
    SharedModule
  ]
})
export class ReservationModule { }
