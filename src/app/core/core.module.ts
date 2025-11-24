import { NgModule, Optional, SkipSelf } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthInterceptor } from './interceptors/auth.interceptor';
import { AuthGuard } from './guards/auth.guard';
import { AuthService } from './services/auth/auth.service';
import { UserService } from './services/user/user.service';
import { ProductService } from './services/product/product.service';
import { CategoryService } from './services/category/category.service';
import { OrderService } from './services/order/order.service';
import { PaymentService } from './services/payment/payment.service';
import { ReservationService } from './services/reservation/reservation.service';
import { InventoryService } from './services/inventory/inventory.service';
import { ReportService } from './services/report/report.service';
import { NotificationService } from './services/notification/notification.service';
import { PromotionService } from './services/promotion/promotion.service';
import { CustomerService } from './services/customer/customer.service';
import { LocationService } from './services/location/location.service';

@NgModule({
  declarations: [],
  imports: [CommonModule, HttpClientModule],
  providers: [
    {
      provide: HTTP_INTERCEPTORS,
      useClass: AuthInterceptor,
      multi: true,
    },
    AuthGuard,
    AuthService,
    UserService,
    ProductService,
    CategoryService,
    OrderService,
    PaymentService,
    ReservationService,
    InventoryService,
    ReportService,
    NotificationService,
    PromotionService,
    CustomerService,
    LocationService,
  ],
})
export class CoreModule {
  constructor(@Optional() @SkipSelf() parentModule: CoreModule) {
    if (parentModule) {
      throw new Error(
        'CoreModule is already loaded. Import it in the AppModule only'
      );
    }
  }
}
