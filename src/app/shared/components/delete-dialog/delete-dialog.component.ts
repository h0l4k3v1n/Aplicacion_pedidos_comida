import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { CustomerService } from 'src/app/core/services/customer/customer.service';
import { ProductService } from 'src/app/core/services/product/product.service';
import { UserService } from 'src/app/core/services/user/user.service';
import { OrderService } from 'src/app/core/services/order/order.service';
import { ReservationService } from 'src/app/core/services/reservation/reservation.service';
import { CategoryService } from 'src/app/core/services/category/category.service';

@Component({
  selector: 'app-delete-dialog',
  templateUrl: './delete-dialog.component.html',
  styleUrls: ['./delete-dialog.component.css'],
})
export class DeleteDialogComponent {
  id: any;
  tableName: any;
  isDeleting = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public key: any,
    private dialogRef: MatDialogRef<DeleteDialogComponent>,
    private _customerService: CustomerService,
    private _productService: ProductService,
    private _userService: UserService,
    private _orderService: OrderService,
    private _reservationService: ReservationService,
    private _categoryService: CategoryService
  ) {
    this.id = key[0];
    this.tableName = key[1];
  }

  delete(): void {
    if (this.isDeleting) {
      return;
    }
    this.isDeleting = true;
    if (this.tableName === 'customer') {
      this._customerService.deleteCustomer(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    } else if (this.tableName === 'product') {
      this._productService.deleteProduct(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    } else if (this.tableName === 'user') {
      this._userService.deleteUser(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    } else if (this.tableName === 'orders') {
      this._orderService.cancelOrder(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    } else if (this.tableName === 'reservation') {
      this._reservationService.deleteReservation(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    } else if (this.tableName === 'category') {
      this._categoryService.deleteCategory(this.id).subscribe(
        () => {
          this.isDeleting = false;
          this.dialogRef.close('deleted');
        },
        (error: any) => {
          this.isDeleting = false;
          if (error.status === 200) {
            this.dialogRef.close('deleted');
          } else {
            this.dialogRef.close('error');
          }
        }
      );
    }

  }

  cancelar(): void {
    if (this.isDeleting) {
      return;
    }
    this.dialogRef.close('canceled');
  }
}
