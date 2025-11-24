import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, FormControl, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef, MatDialog } from '@angular/material/dialog';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { OrderService } from 'src/app/core/services/order/order.service';
import { ProductService } from 'src/app/core/services/product/product.service';
import { CustomerService } from 'src/app/core/services/customer/customer.service';
import { PdfGeneratorService } from 'src/app/core/services/pdf/pdf-generator.service';
import { WhatsappService } from 'src/app/core/services/whatsapp/whatsapp.service';
import { PromotionService } from 'src/app/core/services/promotion/promotion.service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from 'src/app/core/services/auth/auth.service';
import { PaymentCardDialogComponent } from 'src/app/shared/components/payment-card-dialog/payment-card-dialog.component';
import { max } from 'rxjs';
import bankAccounts from 'src/assets/data/bank-accounts.json';

@Component({
  selector: 'app-order-create-dialog',
  templateUrl: './order-create-dialog.component.html',
  styleUrls: ['./order-create-dialog.component.css'],
})
export class OrderCreateDialogComponent implements OnInit {
  orderForm!: FormGroup;
  products: any[] = [];
  listCustomers: any[] = [];
  filteredCustomers: any[] = [];
  selectedCustomer: any = null;
  searchText: string = '';
  showDropdown: boolean = false;
  isOwnerOrAdmin: boolean = false;
  isAdmin: boolean = false;
  currentUserId: string = '';
  loading: boolean = false;
  submitting: boolean = false;
  isEditMode: boolean = false;
  orderId: any = null;
  orderNumber: string = '';
  appliedPromotion: any = null;
  validatingCode: boolean = false;
  discountError: string = '';
  bankAccounts = bankAccounts;
  minDate: string = '';

  paymentMethods = [
    { value: 'EFECTIVO', label: 'Efectivo' },
    { value: 'TARJETA', label: 'Tarjeta' },
    { value: 'TRANSFERENCIA', label: 'Transferencia' },
  ];

  constructor(
    private fb: FormBuilder,
    private _orderService: OrderService,
    private _productService: ProductService,
    private _customerService: CustomerService,
    private _pdfGenerator: PdfGeneratorService,
    private _whatsappService: WhatsappService,
    private _promotionService: PromotionService,
    private _toastService: ToastrService,
    private _authService: AuthService,
    private dialog: MatDialog,
    public dialogRef: MatDialogRef<OrderCreateDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkUserRole();
    this.loadProducts();
    this.setMinDate();

    if (this.isOwnerOrAdmin) {
      this.loadCustomers();
    }

    if (this.data && this.data.length > 0) {
      const orderData = this.data[0];
      const orderId = this.data[1];

      if (orderData && orderId) {
        this.isEditMode = true;
        this.orderId = orderId;
        this.orderNumber = orderData.numero_orden || orderId;
        this.loadOrderData(orderData);
      }
    }
  }

  initForm(): void {
    this.orderForm = this.fb.group({
      usuario_id: [''],
      mesa: ['', [Validators.required, Validators.maxLength(2)]],
      fecha_entrega_programada: [''],
      notas_cliente: [''],
      metodo_pago_preferido: ['EFECTIVO', Validators.required],
      codigo_descuento: [''],
      aplicar_iva: [false],
      items: this.fb.array([]),
    });

    this.addItem();
  }

  setMinDate(): void {
    // Obtener fecha actual en zona horaria de Ecuador
    const ecuadorDate = new Date().toLocaleDateString('en-CA', { 
      timeZone: 'America/Guayaquil' 
    });
    this.minDate = ecuadorDate; // Formato YYYY-MM-DD
  }  get items(): FormArray {
    return this.orderForm.get('items') as FormArray;
  }

  createItem(): FormGroup {
    return this.fb.group({
      producto_id: ['', Validators.required],
      cantidad: [1, [Validators.required, Validators.min(1)]],
      precio_unitario: [{ value: 0, disabled: true }],
      notas_item: [''],
    });
  }

  addItem(): void {
    this.items.push(this.createItem());
  }

  removeItem(index: number): void {
    if (this.items.length > 1) {
      this.items.removeAt(index);
      this.calculateTotal();
    } else {
      this._toastService.warning(
        'Debe haber al menos un producto',
        'Advertencia'
      );
    }
  }
  disableForm() {
    this.orderForm.get('mesa')?.disable();
    this.orderForm.get('fecha_entrega_programada')?.disable();
    this.orderForm.get('notas_cliente')?.disable();
    this.orderForm.get('metodo_pago_preferido')?.disable();
    this.items.controls.forEach((item) => {
      item.get('producto_id')?.disable();
      item.get('cantidad')?.disable();
      item.get('notas_item')?.disable();
      item.get('precio_unitario')?.disable();
    });
  }

  checkUserRole(): void {
    this._authService.getUser().subscribe({
      next: (userStr) => {
        if (userStr) {
          const user = JSON.parse(userStr);
          const userRole = user.rol?.toUpperCase() || '';
          this.isOwnerOrAdmin = userRole === 'OWNER' || userRole === 'ADMIN';
          this.isAdmin = userRole === 'OWNER';
          this.currentUserId = user.id || '';

          if (!this.isOwnerOrAdmin && this.currentUserId) {
            this.orderForm.get('usuario_id')?.setValue(this.currentUserId);
            this.orderForm.get('telefono_contacto')?.setValue(user.telefono);
          }
        }
      },
      error: (error) => {
        console.error('Error al obtener usuario:', error);
      }
    });
  }

  loadCustomers(): void {
    this._customerService.getAllCustomers().subscribe({
      next: (response) => {
        this.listCustomers = response.data.filter(
          (user: any) => user.rol === 'CUSTOMER' || user.rol === 'customer'
        );
        this.filteredCustomers = [...this.listCustomers];
      },
      error: (error) => {
        console.error('Error al cargar clientes:', error);
        this._toastService.error('Error al cargar clientes', 'Error');
      },
    });
  }

  onSearchChange(): void {
    if (!this.searchText || this.searchText.trim() === '') {
      this.filteredCustomers = [...this.listCustomers];
      return;
    }

    const searchLower = this.searchText.toLowerCase().trim();
    this.filteredCustomers = this.listCustomers.filter((cliente: any) => {
      const cedula = (cliente.cedula || '').toLowerCase();
      const nombre = (cliente.nombre || '').toLowerCase();
      const apellido = (cliente.apellido || '').toLowerCase();
      const fullName = `${nombre} ${apellido}`;

      return cedula.includes(searchLower) ||
             nombre.includes(searchLower) ||
             apellido.includes(searchLower) ||
             fullName.includes(searchLower);
    });
  }

  selectCustomer(customer: any): void {
    this.selectedCustomer = customer;
    this.searchText = `${customer.nombre} ${customer.apellido} - ${customer.cedula}`;
    this.showDropdown = false;

    this.orderForm.patchValue({
      usuario_id: customer.id,
      telefono_contacto: customer.telefono,
    });
  }

  clearCustomer(): void {
    this.selectedCustomer = null;
    this.searchText = '';
    this.filteredCustomers = [...this.listCustomers];

    this.orderForm.patchValue({
      usuario_id: '',
      telefono_contacto: '',
    });
  }

  loadProducts(): void {
    this.loading = true;
    this._productService.getAllProducts().subscribe({
      next: (response: any) => {
        this.products = response.data.products;
        this.loading = false;
      },
      error: (error: any) => {
        console.error('Error al cargar productos:', error);
        this._toastService.error('Error al cargar productos', 'Error');
        this.loading = false;
      },
    });
  }

  onProductChange(index: number): void {
    const item = this.items.at(index);
    const productId = item.get('producto_id')?.value;

    if (productId) {
      const product = this.products.find((p) => p.id === Number(productId));
      if (product) {
        item.patchValue({
          precio_unitario: product.precio,
        });
      }
    }

    this.calculateTotal();
  }

  onQuantityChange(): void {
    this.calculateTotal();
  }

  calculateTotal(): number {
    let total = 0;
    this.items.controls.forEach((item) => {
      const cantidad = item.get('cantidad')?.value || 0;
      const precio = item.get('precio_unitario')?.value || 0;
      total += cantidad * precio;
    });
    return total;
  }

  loadOrderData(order: any): void {
    this.orderForm.patchValue({
      mesa: order.mesa,
      telefono_contacto: order.telefono || '',
      fecha_entrega_programada: order.fecha_entrega_programada
        ? order.fecha_entrega_programada.split('T')[0]
        : '',
      notas_cliente:
        order.notas_cliente && order.notas_cliente !== 'null'
          ? order.notas_cliente
          : '',
      metodo_pago_preferido: order.metodo_pago_preferido,
    });

    while (this.items.length > 0) {
      this.items.removeAt(0);
    }

    if (order.items && order.items.length > 0) {
      order.items.forEach((orderItem: any) => {
        const itemGroup = this.fb.group({
          producto_id: [
            orderItem.producto_id || orderItem.producto?.id,
            Validators.required,
          ],
          cantidad: [
            orderItem.cantidad,
            [Validators.required, Validators.min(1)],
          ],
          precio_unitario: [
            { value: orderItem.precio_unitario, disabled: true },
          ],
          notas_item: [
            orderItem.notas_item && orderItem.notas_item !== 'null'
              ? orderItem.notas_item
              : '',
          ],
        });
        this.items.push(itemGroup);
      });
    }
    this.disableForm();
  }

  /**
   * Valida el código de descuento contra las promociones activas
   */
  validateDiscountCode(): void {
    const codigo = this.orderForm.get('codigo_descuento')?.value?.trim().toUpperCase();

    if (!codigo) {
      this._toastService.warning('Ingrese un código de descuento', 'Advertencia');
      return;
    }

    this.validatingCode = true;
    this.discountError = '';
    this.appliedPromotion = null;

    this._promotionService.getActivePromotions().subscribe({
      next: (response: any) => {
        const promotions = Array.isArray(response.data) ? response.data : [response.data];
        const promotion = promotions.find((p: any) => {
          return p.codigo?.toUpperCase() === codigo &&
          p.activo === true;
        }
        );

        this.validatingCode = false;

        if (promotion) {
          // Validar fechas
          const now = new Date();
          const inicio = new Date(promotion.fecha_inicio);
          const fin = new Date(promotion.fecha_fin);

          if (now < inicio) {
            this.discountError = 'Esta promoción aún no está vigente';
            return;
          }

          if (now > fin) {
            this.discountError = 'Esta promoción ha expirado';
            return;
          }

          this.appliedPromotion = promotion;
          this._toastService.success(
            `Descuento del ${promotion.valor}% aplicado correctamente`,
            'Promoción Aplicada'
          );
        } else {
          this.discountError = 'Código de descuento inválido o inactivo';
        }
      },
      error: (error: any) => {
        console.error('Error al validar código:', error);
        this.validatingCode = false;
        this.discountError = 'Error al validar el código';
      }
    });
  }

  /**
   * Calcula el monto del descuento
   */
  calculateDiscount(): number {
    if (!this.appliedPromotion) return 0;
    const subtotal = this.calculateTotal();
    return (subtotal * this.appliedPromotion.valor) / 100;
  }

  /**
   * Calcula el IVA (15%)
   */
  calculateIVA(): number {
    if (!this.orderForm.get('aplicar_iva')?.value) return 0;
    const subtotal = this.calculateTotal();
    const discount = this.calculateDiscount();
    const subtotalConDescuento = subtotal - discount;
    return subtotalConDescuento * 0.15;
  }

  /**
   * Evento cuando cambia el checkbox de IVA
   */
  onIvaChange(): void {
    // Forzar recálculo del total
    this.calculateTotal();
  }

  /**
   * Calcula el total final con descuento e IVA aplicado
   */
  getFinalTotal(): number {
    const subtotal = this.calculateTotal();
    const discount = this.calculateDiscount();
    const iva = this.calculateIVA();
    return subtotal - discount + iva;
  }

  //Metodo para enviar el formulario - crear orden
  onSubmit(): void {
    if (this.orderForm.invalid) {
      this.orderForm.markAllAsTouched();
      this._toastService.warning(
        'Por favor complete todos los campos requeridos',
        'Formulario Incompleto'
      );
      return;
    }

    // Si el método de pago es TARJETA, abrir modal de pago
    const paymentMethod = this.orderForm.get('metodo_pago_preferido')?.value;
    if (paymentMethod === 'TARJETA') {
      this.openPaymentModal();
      return;
    }

    // Continuar con creación normal para EFECTIVO o TRANSFERENCIA
    this.createOrder();
  }

  /**
   * Abre el modal de pago con tarjeta
   */
  openPaymentModal(): void {
    const finalTotal = this.getFinalTotal();

    const dialogRef = this.dialog.open(PaymentCardDialogComponent, {
      width: '500px',
      disableClose: true,
      data: { amount: finalTotal }
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result && result.success) {
        this._toastService.success(
          `Pago procesado correctamente. ID: ${result.transactionId}`,
          'Pago Exitoso'
        );
        // Continuar con la creación del pedido
        this.createOrder();
      } else if (result && !result.success) {
        this._toastService.error(
          result.errorMessage || 'Error al procesar el pago',
          'Pago Rechazado'
        );
      }
    });
  }

  /**
   * Crea el pedido después de validar el pago
   */
  createOrder(): void {
    this.submitting = true;
    const formData = this.orderForm.getRawValue();

    if (!this.isOwnerOrAdmin && this.currentUserId) {
      formData.usuario_id = this.currentUserId;
    }

    if (formData.fecha_entrega_programada) {
      formData.fecha_entrega_programada = new Date(
        formData.fecha_entrega_programada
      ).toISOString();
    } else {
      delete formData.fecha_entrega_programada;
    }

    formData.items = formData.items.map((item: any) => ({
      producto_id: Number(item.producto_id),
      cantidad: Number(item.cantidad),
      precio_unitario: Number(item.precio_unitario),
      notas_item: item.notas_item?.trim() || 'null',
    }));

    formData.notas_cliente = formData.notas_cliente?.trim() || 'null';

    delete formData.codigo_descuento;

    this._orderService.createOrder(formData).subscribe({
      next: (response: any) => {
        const orderDataForPDF = {
          numero_orden:
            response.data?.numero_orden || response.numero_orden || 'N/A',
          mesa: formData.mesa,
          metodo_pago_preferido: formData.metodo_pago_preferido,
          fecha_pedido: new Date(),
          fecha_entrega_programada: formData.fecha_entrega_programada || null,
          notas_cliente: formData.notas_cliente,
          items: formData.items.map((item: any) => ({
            producto: this.products.find((p) => p.id === item.producto_id),
            cantidad: item.cantidad,
            precio_unitario: item.precio_unitario,
            notas_item: item.notas_item,
          })),
          total: this.getFinalTotal(),
          descuento: this.appliedPromotion ? this.calculateDiscount() : 0,
          porcentaje_descuento: this.appliedPromotion ? this.appliedPromotion.valor : 0,
          aplicar_iva: formData.aplicar_iva || false
        };

        this._pdfGenerator.generateOrderPDF(orderDataForPDF);

        if (response.success && response.data) {
          const paymentMethod = formData.metodo_pago_preferido;

          // Si es TRANSFERENCIA, enviar datos bancarios
          if (paymentMethod === 'TRANSFERENCIA') {
            const transferData = {
              phoneNumber: formData.telefono_contacto,
              orderNumber: response.data.numero_orden,
              total: this.getFinalTotal(),
              bankAccounts: this.bankAccounts
            };

            this._whatsappService.sendBankTransferDetails(transferData).subscribe({
              next: (whatsappResponse: any) => {
                this._toastService.success(
                  'Pedido creado exitosamente, PDF generado y datos bancarios enviados por WhatsApp',
                  'Éxito'
                );
              },
              error: (whatsappError: any) => {
                console.error('Error al enviar WhatsApp:', whatsappError);
                this._toastService.warning(
                  'Pedido creado y PDF generado, pero no se pudieron enviar los datos bancarios por WhatsApp',
                  'Éxito Parcial'
                );
              }
            });
          } else {
            // Para EFECTIVO y TARJETA, enviar confirmación normal
            const whatsappData = {
              phoneNumber: formData.telefono_contacto,
              orderNumber: response.data.numero_orden,
              total: this.getFinalTotal()
            };

            this._whatsappService.sendOrderConfirmation(whatsappData).subscribe({
              next: (whatsappResponse: any) => {
                  this._toastService.success(
                  'Pedido creado exitosamente, PDF generado y confirmación enviada por WhatsApp',
                  'Éxito'
                );
              },
              error: (whatsappError: any) => {
                console.error('Error al enviar WhatsApp:', whatsappError);
                this._toastService.warning(
                  'Pedido creado y PDF generado, pero no se pudo enviar la confirmación por WhatsApp',
                  'Éxito Parcial'
                );
              }
            });
          }
        } else {
          this._toastService.success(
            'Pedido creado exitosamente y PDF generado',
            'Éxito'
          );
        }
        this.submitting = false;
        this.dialogRef.close('created');
      },
      error: (error: any) => {
        if (error.status === 0 || error.status === 500) {
          const orderDataForPDF = {
            numero_orden: 'Generando...',
            mesa: formData.mesa,
            metodo_pago_preferido: formData.metodo_pago_preferido,
            fecha_pedido: new Date(),
            fecha_entrega_programada: formData.fecha_entrega_programada || null,
            notas_cliente: formData.notas_cliente,
            items: formData.items.map((item: any) => ({
              producto: this.products.find((p) => p.id === item.producto_id),
              cantidad: item.cantidad,
              precio_unitario: item.precio_unitario,
              notas_item: item.notas_item,
            })),
            total: this.getFinalTotal(),
          };

          this._pdfGenerator.generateOrderPDF(orderDataForPDF);

          this._toastService.success(
            'Pedido creado y PDF generado. Recargando lista...',
            'Éxito',
            { timeOut: 3000 }
          );
          this.submitting = false;
          setTimeout(() => {
            this.dialogRef.close('created');
          }, 1000);
        } else {
          const errorMsg =
            error?.error?.message ||
            error?.message ||
            'Error al crear el pedido';
          this._toastService.error(errorMsg, 'Error');
          this.submitting = false;
        }
      },
    });
  }
  onCancel(): void {
    this.dialogRef.close();
  }
}
