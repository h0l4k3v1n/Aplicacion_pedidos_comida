import {
  Component,
  Input,
  Output,
  EventEmitter,
  HostListener,
  OnInit,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/core/services/auth/auth.service';

interface NavigationItem {
  title: string;
  href: string;
  icon?: string;
  children?: NavigationItem[];
}

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css'],
})

export class SidebarComponent implements OnInit {
  @Input() isOpen = true;
  @Output() toggleChange = new EventEmitter<boolean>();
  isMobile = false;
  role!: any;
  user!: any;

  constructor(private _authService: AuthService, private _router: Router) {}
  navigationItems: NavigationItem[] = [];

  ngOnInit() {
    this.checkIfMobile();
    this.getUsuario();
  }

  getUsuario() {
    this._authService.getUser().subscribe({
      next: (response: any) => {
        const userData =
          typeof response === 'string' ? JSON.parse(response) : response;
        this.user = userData;
        this.role = userData.rol;
        this.loadNavigationItems();
      },
      error: (err) => {
        console.error('Error al obtener usuario:', err);
      },
    });
  }

  loadNavigationItems() {
    if (this.role === 'CUSTOMER') {
      this.navigationItems = [
        {
          title: 'Pedidos',
          href: '/customer/orders',
          icon: '🛒',
        },

        {
          title: 'Reservas',
          href: '/customer/reservation',
          icon: '📅',
        },
      ];
    } else if (this.role === 'OWNER') {
      this.navigationItems = [
        {
          title: 'Dashboard | Inicio',
          href: '/owner/dashboard',
          icon: '📊',
        },
        {
          title: 'Pedidos',
          href: '/owner/orders',
          icon: '🛒',
        },
        {
          title: 'Reservas',
          href: '/owner/reservation',
          icon: '📅',
        },
        {
          title: 'Clientes',
          href: '/owner/customer',
          icon: '👥',
        },
        {
          title: 'Productos',
          href: '/owner/product',
          icon: '🍽️',
        },
        {
          title: 'Categorías',
          href: '/owner/category',
          icon: '🏷️',
        },
        {
          title: 'Promociones',
          href: '/owner/promotion',
          icon: '🎁',
        },
        {
          title: 'Seguimiento',
          href: '/owner/seguimiento',
          icon: '📍',
        },
        {
          title: 'Reportes',
          href: '/owner/reports',
          icon: '📈',
        },
      ];
    }
  }

  @HostListener('window:resize')
  onResize() {
    this.checkIfMobile();
  }

  checkIfMobile() {
    this.isMobile = window.innerWidth < 992;
  }

  toggleSidebar() {
    this.isOpen = !this.isOpen;
    this.toggleChange.emit(this.isOpen);
  }

  onNavigate() {
    if (this.isMobile && this.isOpen) {
      this.isOpen = false;
      this.toggleChange.emit(this.isOpen);
    }
  }

  logout() {
    this._authService.logout().subscribe({
      next: () => {
        this._authService.removeUser();
        this._authService.removeToken();
        this._router.navigate(['/login']);
      },
      error: (err) => {
        console.error('Logout error', err);
      },
    });
  }
}
