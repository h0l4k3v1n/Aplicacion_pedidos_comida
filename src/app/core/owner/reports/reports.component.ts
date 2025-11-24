import { Component, HostListener, OnInit } from '@angular/core';
import { ReportService } from '../../services/report/report.service';
import { AuthService } from '../../services/auth/auth.service';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface ReportType {
  value: string;
  label: string;
  description: string;
  requiresDates: boolean;
}

@Component({
  selector: 'app-reports',
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit {
  sidebarOpen: boolean = true;
  isDesktop!: boolean; 

  reportTypes: ReportType[] = [
    {
      value: 'sales',
      label: 'Reporte de Ventas',
      description: 'Resumen de ventas, ingresos y productos más vendidos',
      requiresDates: true
    },
    {
      value: 'products',
      label: 'Reporte de Productos',
      description: 'Estadísticas de productos y movimientos',
      requiresDates: true
    },
    {
      value: 'customers',
      label: 'Reporte de Clientes',
      description: 'Información de clientes y su actividad',
      requiresDates: true
    },
    {
      value: 'payments',
      label: 'Reporte de Pagos',
      description: 'Detalle de pagos y métodos utilizados',
      requiresDates: true
    }
  ];

  selectedReport: string = '';
  startDate: string = '';
  endDate: string = '';
  loading: boolean = false;
  reportData: any = null;
  currentUser: any = null;

  constructor(
    private reportService: ReportService,
    private authService: AuthService
  ) { }

  ngOnInit(): void {
    const userStr = localStorage.getItem('currentUser');
    if (userStr) {
      this.currentUser = JSON.parse(userStr);
    }
    this.checkDeviceType();
    this.checkScreenSize();

    const today = new Date();
    const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, today.getDate());

    this.endDate = this.formatDate(today);
    this.startDate = this.formatDate(lastMonth);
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


  formatDate(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  onReportTypeChange(): void {
    this.reportData = null;
  }

  generateReport(): void {
    if (!this.startDate || !this.endDate) {
      alert('Por favor seleccione las fechas de inicio y fin');
      return;
    }

    this.loading = true;
    this.reportData = null;

    switch (this.selectedReport) {
      case 'sales':
        this.generateSalesReport();
        break;
      case 'products':
        this.generateProductsReport();
        break;
      case 'customers':
        this.generateCustomersReport();
        break;
      case 'payments':
        this.generatePaymentsReport();
        break;
    }
  }

  generateSalesReport(): void {
    this.reportService.getSalesReport({
      startDate: this.startDate,
      endDate: this.endDate,
      groupBy: 'hour'
    }).subscribe({
      next: (response) => {
        this.reportData = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al generar reporte:', error);
        alert('Error al generar el reporte de ventas');
        this.loading = false;
      }
    });
  }

  generateProductsReport(): void {
    this.reportService.getProductsReport(this.startDate, this.endDate).subscribe({
      next: (response) => {
        this.reportData = response.data.products;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al generar reporte:', error);
        alert('Error al generar el reporte de productos');
        this.loading = false;
      }
    });
  }

  generateCustomersReport(): void {
    this.reportService.getCustomersReport(this.startDate, this.endDate).subscribe({
      next: (response) => {
        this.reportData = response.data.customers;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al generar reporte:', error);
        alert('Error al generar el reporte de clientes');
        this.loading = false;
      }
    });
  }

  generatePaymentsReport(): void {
    this.reportService.getPaymentsReport({
      startDate: this.startDate,
      endDate: this.endDate
    }).subscribe({
      next: (response) => {
        this.reportData = response.data;
        this.loading = false;
      },
      error: (error) => {
        console.error('Error al generar reporte:', error);
        alert('Error al generar el reporte de pagos');
        this.loading = false;
      }
    });
  }

  downloadPDF(): void {
    if (!this.reportData) {
      alert('Primero debe generar un reporte');
      return;
    }

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();

    try {
      const img = new Image();
      img.src = 'assets/icono/icono-login.png';
      doc.addImage(img, 'PNG', 15, 10, 20, 20);
    } catch (error) {
    }

    doc.setFontSize(20);
    doc.setTextColor(40, 40, 40);
    doc.text('El Original', 40, 20);

    doc.setFontSize(16);
    doc.setTextColor(60, 60, 60);
    const reportTitle = this.reportTypes.find(r => r.value === this.selectedReport)?.label || 'Reporte';
    doc.text(reportTitle, 40, 28);

    doc.setFontSize(10);
    doc.setTextColor(100, 100, 100);
    const currentDate = new Date();
    const dateStr = currentDate.toLocaleDateString('es-EC', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
    const timeStr = currentDate.toLocaleTimeString('es-EC');

    doc.text(`Generado por: ${this.currentUser?.nombre || 'Usuario'} ${this.currentUser?.apellido || ''}`, 15, 40);
    doc.text(`Fecha de generación: ${dateStr}`, 15, 45);
    doc.text(`Hora: ${timeStr}`, 15, 50);
    doc.text(`Período: ${this.startDate} al ${this.endDate}`, 15, 55);

    doc.setDrawColor(200, 200, 200);
    doc.line(15, 60, pageWidth - 15, 60);

    let startY = 70;

    switch (this.selectedReport) {
      case 'sales':
        startY = this.addSalesReportContent(doc, startY);
        break;
      case 'products':
        startY = this.addProductsReportContent(doc, startY);
        break;
      case 'customers':
        startY = this.addCustomersReportContent(doc, startY);
        break;
      case 'payments':
        startY = this.addPaymentsReportContent(doc, startY);
        break;
    }

    const pageCount = (doc as any).internal.getNumberOfPages();
    for (let i = 1; i <= pageCount; i++) {
      doc.setPage(i);
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(
        `Página ${i} de ${pageCount}`,
        pageWidth / 2,
        pageHeight - 10,
        { align: 'center' }
      );
    }

    const fileName = `${this.selectedReport}_${this.startDate}_${this.endDate}.pdf`;
    doc.save(fileName);
  }

  addSalesReportContent(doc: jsPDF, startY: number): number {

    const data = this.reportData;

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Resumen de Ventas', 15, startY);
    startY += 10;

    doc.setFontSize(11);
    doc.setTextColor(60, 60, 60);
    if (data.summary) {
      doc.text(`Total de Pedidos: ${data.summary.totalOrders || 0}`, 15, startY);
      startY += 7;
      doc.text(`Ingresos Totales: $${(data.summary.totalRevenue || 0).toFixed(2)}`, 15, startY);
      startY += 7;
      doc.text(`Valor Promedio por Pedido: $${(data.summary.averageOrderValue || 0).toFixed(2)}`, 15, startY);
      startY += 15;
    }

    if (data.topProducts && data.topProducts.length > 0) {
      doc.setFontSize(12);
      doc.text('Productos Más Vendidos', 15, startY);
      startY += 5;

      const tableData = data.topProducts.map((item: any) => [
        item.product?.name || 'N/A',
        item.totalQuantity || 0,
        `$${(item.totalRevenue || 0).toFixed(2)}`
      ]);

      autoTable(doc, {
        startY: startY,
        head: [['Producto', 'Cantidad', 'Ingresos']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [24, 194, 156] }
      });

      startY = (doc as any).lastAutoTable.finalY + 10;
    }
    return startY;
  }

  addProductsReportContent(doc: jsPDF, startY: number): number {
    const data = this.reportData;

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Reporte de Productos', 15, startY);
    startY += 10;

    if (data && Array.isArray(this.reportData)) {
      const tableData = this.reportData.map((item: any) => [
        item.nombre || 'N/A',
        item.categoria.nombre || 'N/A',
        item.stock_actual || 0,
        `$${(item.precio || 0).toFixed(2)}`,
        item.stats ? 'Activo' : 'Inactivo'
      ]);

      autoTable(doc, {
        startY: startY,
        head: [['Producto', 'Categoría', 'Stock', 'Precio', 'Estado']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [24, 194, 156] }
      });
      startY = (doc as any).lastAutoTable.finalY + 10;
    }
    return startY;
  }

  addCustomersReportContent(doc: jsPDF, startY: number): number {
    const data = this.reportData;
    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Reporte de Clientes', 15, startY);
    startY += 10;

    if (data && Array.isArray(data)) {
      const tableData = data.map((item: any) => [
        item.nombre || 'N/A',
        item.apellido || 'N/A',
        item.email || 'N/A',
        item.telefono || 'N/A',
        item.totalOrders || 0
      ]);

      autoTable(doc, {
        startY: startY,
        head: [['Nombre', 'Apellido', 'Email', 'Teléfono', 'Pedidos']],
        body: tableData,
        theme: 'striped',
        headStyles: { fillColor: [24, 194, 156] }
      });

      startY = (doc as any).lastAutoTable.finalY + 10;
    }
    return startY;
  }

  addPaymentsReportContent(doc: jsPDF, startY: number): number {
    const data = this.reportData;

    doc.setFontSize(14);
    doc.setTextColor(40, 40, 40);
    doc.text('Reporte de Pagos', 15, startY);
    startY += 10;

    if (data) {
      doc.setFontSize(11);
      doc.setTextColor(60, 60, 60);
      if (data.summary) {
        doc.text(`Total de Pagos: ${data.summary.totalPayments || 0}`, 15, startY);
        startY += 7;
        doc.text(`Monto Total: $${(data.summary.totalAmount || 0).toFixed(2)}`, 15, startY);
        startY += 15;
      }

      if (data.payments && Array.isArray(data.payments)) {
        const tableData = data.payments.map((item: any) => [
          item.id || 'N/A',
          item.method || 'N/A',
          `$${(item.amount || 0).toFixed(2)}`,
          item.status || 'N/A',
          new Date(item.date).toLocaleDateString('es-EC')
        ]);

        autoTable(doc, {
          startY: startY,
          head: [['ID', 'Método', 'Monto', 'Estado', 'Fecha']],
          body: tableData,
          theme: 'striped',
          headStyles: { fillColor: [24, 194, 156] }
        });

        startY = (doc as any).lastAutoTable.finalY + 10;
      }
    }
    return startY;
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  onSidebarToggle(isOpen: boolean): void {
    this.sidebarOpen = isOpen;
  }

  getSelectedReportType(): ReportType | undefined {
    return this.reportTypes.find(r => r.value === this.selectedReport);
  }

  isArray(value: any): boolean {
    return Array.isArray(value);
  }
}
