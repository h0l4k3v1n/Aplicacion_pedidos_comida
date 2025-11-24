import {
  Component,
  OnInit,
  ViewChild,
  HostListener,
  OnDestroy,
} from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Router, NavigationStart } from '@angular/router';
import { PromotionCreateDialogComponent } from '../promotion-create-dialog/promotion-create-dialog.component';
import { DeleteDialogComponent } from 'src/app/shared/components/delete-dialog/delete-dialog.component';
import { PromotionService } from 'src/app/core/services/promotion/promotion.service';
import { ToastrService } from 'ngx-toastr';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

export class Promotion {
  id!: string;
  titulo!: string;
  descripcion!: string;
  tipo!: string;
  valor!: number;
  codigo!: string;
  fecha_inicio!: string;
  fecha_fin!: string;
  uso_maximo!: number;
  uso_actual!: number;
  activo!: boolean;
  imagen_url?: string;
}

@Component({
  selector: 'app-promotion-list',
  templateUrl: './promotion-list.component.html',
  styleUrls: ['./promotion-list.component.css'],
})
export class PromotionListComponent implements OnInit, OnDestroy {
  searchTerm: string = '';
  isDesktop!: boolean;
  listPromotions: Promotion[] = [];
  filteredPromotions: Promotion[] = [];
  noResults: boolean = false;
  sidebarOpen = false;
  private routerSubscription?: Subscription;

  activeTab: string = 'activas';
  tabs = [
    { id: 'activas', label: 'Activas', count: 0 },
    { id: 'expiradas', label: 'Expiradas', count: 0 },
  ];

  constructor(
    private dialog: MatDialog,
    private _promotionService: PromotionService,
    private _toastService: ToastrService,
    private router: Router
  ) {}

  async ngOnInit(): Promise<void> {
    this.checkDeviceType();
    this.checkScreenSize();
    await this.loadData();

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => {
        this.dialog.closeAll();
      });
  }

  ngOnDestroy(): void {
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
    this.dialog.closeAll();
  }

  @HostListener('window:resize', ['$event'])
  onResize(event: any): void {
    this.checkDeviceType();
    this.checkScreenSize();
  }

  private checkDeviceType(): void {
    this.isDesktop = window.innerWidth > 768;
  }

  private checkScreenSize(): void {
    if (window.innerWidth >= 992) {
      this.sidebarOpen = true;
    } else {
      this.sidebarOpen = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }

  async loadData() {
    await this._promotionService.getAllPromotions().subscribe({
      next: (response: any) => {
        this.listPromotions = response.data?.promotions || [];
        this.updateTabCounts();
        this.filterPromotions();
      },
      error: (err) => {
        console.error('Error al cargar promociones:', err);
        this.listPromotions = [];
        this.filteredPromotions = [];
      },
    });
  }

  updateTabCounts() {
    this.tabs[0].count = this.listPromotions.filter(p => p.activo === true).length;
    this.tabs[1].count = this.listPromotions.filter(p => p.activo === false).length;
  }

  setActiveTab(tabId: string) {
    this.activeTab = tabId;
    this.filterPromotions();
  }

  filterPromotions() {
    let filtered = [...this.listPromotions];
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.titulo.toLowerCase().includes(search) ||
          p.codigo.toLowerCase().includes(search) ||
          p.descripcion.toLowerCase().includes(search)
      );
    }

    switch (this.activeTab) {
      case 'activas':
        filtered = filtered.filter(p => p.activo === true);
        break;
      case 'expiradas':
        filtered = filtered.filter(p => p.activo === false);
        break;
    }
    this.filteredPromotions = filtered;
    this.noResults = filtered.length === 0;
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.searchTerm = filterValue.trim();
    this.filterPromotions();
  }

  openCreatePromotionDialog() {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }

    this.dialog
      .open(PromotionCreateDialogComponent, {
        width: '600px',
        maxWidth: '90vw',
        height: 'auto',
        maxHeight: '80vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [''],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'created') {
          this._toastService.success(
            'Promoción creada con éxito',
            'Promoción Creada',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'increasing',
            }
          );
          await this.loadData();
        }
      });
  }

  openDeleteDialog(id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(DeleteDialogComponent, {
        width: '400px',
        maxWidth: '90vw',
        height: 'auto',
        maxHeight: '80vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [id, 'promotion'],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'deleted') {
          this._toastService.success(
            'Promoción eliminada con éxito',
            'Promoción Eliminada',
            {
              timeOut: 2000,
              progressBar: true,
              progressAnimation: 'increasing',
            }
          );
          await this.loadData();
        }
      });
  }

  openEditDialog(element: any, element_id: any) {
    if (this.dialog.openDialogs.length > 0) {
      return;
    }
    this.dialog
      .open(PromotionCreateDialogComponent, {
        width: '600px',
        maxWidth: '90vw',
        height: 'auto',
        maxHeight: '80vh',
        panelClass: 'centered-dialog',
        autoFocus: true,
        disableClose: true,
        hasBackdrop: true,
        backdropClass: 'custom-backdrop',
        data: [element_id, element],
      })
      .afterClosed()
      .subscribe(async (result) => {
        if (result === 'updated') {
          this._toastService.success(
            'Promoción actualizada con éxito',
            'Promoción Actualizada',
            {
              progressBar: true,
              timeOut: 2000,
              progressAnimation: 'decreasing',
            }
          );
          await this.loadData();
        }
      });
  }

  getPromotionStatus(promotion: Promotion): string {
    return promotion.activo ? 'Activa' : 'Expirada';
  }

  getPromotionStatusClass(promotion: Promotion): string {
    return promotion.activo ? 'status-active' : 'status-expired';
  }

  getPromotionProgress(promotion: Promotion): number {
    if (promotion.uso_maximo === 0) return 0;
    return (promotion.uso_actual / promotion.uso_maximo) * 100;
  }

  getPromotionTypeIcon(tipo: string): string {
    switch (tipo.toLowerCase()) {
      case 'porcentaje':
        return '📊';
      case 'descuento':
        return '💰';
      case 'codigo':
        return '🎟️';
      default:
        return '🎁';
    }
  }
}
