import { Injectable } from '@angular/core';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

@Injectable({
  providedIn: 'root',
})
export class PdfGeneratorService {
  constructor() {}

  /**
   * Genera un PDF con los detalles del pedido
   * @param orderData Datos del pedido
   */
  generateOrderPDF(orderData: any): void {
    const doc = new jsPDF();

    const brownColor: [number, number, number] = [139, 69, 19]; // Marrón (#8b4513)
    const tealColor: [number, number, number] = [26, 188, 156]; // Verde turquesa (#1abc9c)
    const darkColor: [number, number, number] = [33, 37, 41]; // Gris oscuro
    const lightGray: [number, number, number] = [248, 249, 250];

    let yPosition = 20;

    try {
      const img = new Image();
      img.src = 'assets/icono/icono-login.png';
      doc.addImage(img, 'PNG', 15, 10, 20, 20);
    } catch (error) {}

    doc.setFontSize(24);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('El Original', 45, yPosition + 3);

    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text('Comprobante de Pedido', 45, yPosition + 10);

    yPosition += 20;

    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'normal');

    doc.setFont('helvetica', 'bold');
    doc.text('Generado por:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    const generadorNombre =
      orderData.usuario_creador?.nombre && orderData.usuario_creador?.apellido
        ? `${orderData.usuario_creador.nombre} ${orderData.usuario_creador.apellido}`
        : orderData.usuario?.nombre && orderData.usuario?.apellido
        ? `${orderData.usuario.nombre} ${orderData.usuario.apellido}`
        : 'Admin Sistema';
    doc.text(generadorNombre, 50, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Fecha de generación:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(this.formatDateTime(new Date()), 155, yPosition);

    yPosition += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('N° Orden:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(orderData.numero_orden || 'N/A', 50, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Mesa:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(orderData.mesa || 'N/A', 130, yPosition);

    yPosition += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Fecha del Pedido:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(
      this.formatDate(orderData.fecha_pedido || new Date()),
      50,
      yPosition
    );

    doc.setFont('helvetica', 'bold');
    doc.text('Método de Pago:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(
      this.getPaymentMethodLabel(orderData.metodo_pago_preferido),
      145,
      yPosition
    );

    yPosition += 6;

    if (orderData.fecha_entrega_programada) {
      doc.setFont('helvetica', 'bold');
      doc.text('Fecha Programada:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(
        this.formatDate(orderData.fecha_entrega_programada),
        50,
        yPosition
      );
      yPosition += 6;
    }

    if (orderData.cliente_nombre || orderData.usuario?.nombre) {
      const clientName =
        orderData.cliente_nombre ||
        `${orderData.usuario?.nombre || ''} ${
          orderData.usuario?.apellido || ''
        }`.trim();
      doc.setFont('helvetica', 'bold');
      doc.text('Cliente:', 20, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(clientName || 'Cliente General', 50, yPosition);

      if (orderData.cliente_cedula || orderData.usuario?.cedula) {
        const clienteCedula =
          orderData.cliente_cedula || orderData.usuario?.cedula || '';
        doc.setFont('helvetica', 'bold');
        doc.text('Cédula:', 110, yPosition);
        doc.setFont('helvetica', 'normal');
        doc.text(clienteCedula, 135, yPosition);
      }

      yPosition += 6;
    }

    if (orderData.notas_cliente && orderData.notas_cliente !== 'null') {
      doc.setFont('helvetica', 'bold');
      doc.text('Notas:', 20, yPosition);
      doc.setFont('helvetica', 'normal');

      const notasLines = doc.splitTextToSize(orderData.notas_cliente, 150);
      doc.text(notasLines, 50, yPosition);
      yPosition += notasLines.length * 5 + 2;
    }

    yPosition += 5;

    doc.setFontSize(16);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('Detalles del Pedido', 20, yPosition);

    yPosition += 10;

    const tableData = orderData.items.map((item: any) => [
      item.producto?.nombre || item.nombre_producto || 'Producto',
      `$${(item.precio_unitario || 0).toFixed(2)}`,
      item.cantidad || 0,
      `$${((item.precio_unitario || 0) * (item.cantidad || 0)).toFixed(2)}`,
    ]);

    autoTable(doc, {
      startY: yPosition,
      head: [['Producto', 'Precio Unit.', 'Cantidad', 'Subtotal']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: tealColor,
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        fontSize: 10,
        halign: 'left',
      },
      bodyStyles: {
        fontSize: 9,
        textColor: darkColor,
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245],
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 30, halign: 'right' },
        2: { cellWidth: 30, halign: 'center' },
        3: { cellWidth: 40, halign: 'right' },
      },
      margin: { left: 20, right: 20 },
    });

    yPosition = (doc as any).lastAutoTable.finalY + 10;

    // ==================== CÁLCULOS DE TOTALES ====================
    const subtotal = this.calculateTotal(orderData.items);
    const descuento = orderData.descuento || 0;
    const porcentajeDescuento = orderData.porcentaje_descuento || 0;
    const aplicarIva = orderData.aplicar_iva || false;
    const iva = aplicarIva ? (subtotal - descuento) * 0.15 : 0;
    const total = subtotal - descuento + iva;

    // ==================== DESGLOSE DE TOTALES ====================
    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'normal');

    // Mostrar subtotal si hay descuento o IVA
    if (descuento > 0 || aplicarIva) {
      doc.setFont('helvetica', 'bold');
      doc.text('Subtotal:', 135, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(`$${subtotal.toFixed(2)}`, 185, yPosition, { align: 'right' });
      yPosition += 6;
    }

    // Mostrar descuento si existe
    if (descuento > 0) {
      doc.setFont('helvetica', 'bold');
      doc.text(`Descuento (${porcentajeDescuento}%):`, 135, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(220, 53, 69); // Rojo para descuento
      doc.text(`-$${descuento.toFixed(2)}`, 185, yPosition, { align: 'right' });
      doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
      yPosition += 6;
    }

    // Mostrar IVA si está aplicado
    if (aplicarIva) {
      doc.setFont('helvetica', 'bold');
      doc.text('IVA (15%):', 135, yPosition);
      doc.setFont('helvetica', 'normal');
      doc.text(`$${iva.toFixed(2)}`, 185, yPosition, { align: 'right' });
      yPosition += 6;
    }

    // Separador antes del total
    if (descuento > 0 || aplicarIva) {
      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.5);
      doc.line(130, yPosition, 190, yPosition);
      yPosition += 4;
    }

    doc.setFillColor(tealColor[0], tealColor[1], tealColor[2]);
    doc.rect(130, yPosition - 2, 60, 10, 'F');

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(255, 255, 255);
    doc.text('TOTAL:', 135, yPosition + 5);
    doc.text(`$${total.toFixed(2)}`, 185, yPosition + 5, { align: 'right' });

    yPosition += 20;

    doc.setFontSize(9);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'italic');
    doc.text('Gracias por su preferencia', 105, yPosition, { align: 'center' });

    const fileName = `Pedido_${
      orderData.numero_orden || 'N/A'
    }_${Date.now()}.pdf`;
    doc.save(fileName);
  }


  private calculateTotal(items: any[]): number {
    return items.reduce((total, item) => {
      return total + (item.precio_unitario || 0) * (item.cantidad || 0);
    }, 0);
  }

  private formatDate(date: string | Date): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}/${month}/${year}`;
  }

  private formatDateTime(date: Date): string {
    const d = new Date(date);
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    return `${day}/${month}/${year} ${hours}:${minutes}`;
  }

  private getPaymentMethodLabel(method: string): string {
    const methods: any = {
      EFECTIVO: 'Efectivo',
      TARJETA: 'Tarjeta',
      TRANSFERENCIA: 'Transferencia',
    };
    return methods[method] || method || 'N/A';
  }

  /**
   * Genera un PDF con los detalles de la reserva
   * @param reservationData Datos de la reserva
   */
  generateReservationPDF(reservationData: any): void {
    const doc = new jsPDF();

    const brownColor: [number, number, number] = [139, 69, 19];
    const tealColor: [number, number, number] = [26, 188, 156];
    const darkColor: [number, number, number] = [33, 37, 41];
    const lightGray: [number, number, number] = [248, 249, 250];

    let yPosition = 20;

    // ==================== LOGO CIRCULAR ====================
    doc.setFillColor(brownColor[0], brownColor[1], brownColor[2]);
    doc.circle(30, yPosition + 5, 8, 'F');

    doc.setFontSize(16);
    doc.setTextColor(255, 255, 255);
    doc.setFont('helvetica', 'bold');
    doc.text('⚑', 30, yPosition + 8, { align: 'center' });

    // ==================== ENCABEZADO ====================

    doc.setFontSize(24);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('El Original', 45, yPosition + 3);

    doc.setFontSize(14);
    doc.setTextColor(100, 100, 100);
    doc.setFont('helvetica', 'normal');
    doc.text('Comprobante de Reserva', 45, yPosition + 10);

    yPosition += 20;

    doc.setFontSize(9);
    doc.setTextColor(120, 120, 120);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generado por: Admin Sistema`, 20, yPosition);
    yPosition += 4;
    doc.text(
      `Fecha de generación: ${this.formatDateTime(new Date())}`,
      20,
      yPosition
    );
    yPosition += 4;
    const periodoFecha = this.formatDate(reservationData.fecha_reserva);
    const horaReserva = reservationData.hora_reserva || 'N/A';
    doc.text(`Hora: ${horaReserva}`, 20, yPosition);

    yPosition += 10;

    // ==================== INFORMACIÓN DEL CLIENTE ====================
    doc.setFontSize(16);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('Datos del Cliente', 20, yPosition);

    yPosition += 10;

    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);

    doc.setFont('helvetica', 'bold');
    doc.text('Nombre:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(reservationData.nombre_contacto || 'N/A', 50, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Cédula:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(reservationData.cedula || 'N/A', 135, yPosition);

    yPosition += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Teléfono:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(reservationData.telefono_contacto || 'N/A', 50, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Email:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    const emailText = reservationData.email_contacto || 'N/A';
    doc.text(emailText, 135, yPosition);

    yPosition += 12;

    // ==================== DETALLES DE LA RESERVA ====================
    doc.setFontSize(16);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('Detalles de la Reserva', 20, yPosition);

    yPosition += 10;

    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('Fecha de Registro:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(
      this.formatDateTime(reservationData.fecha_registro || new Date()),
      60,
      yPosition
    );

    yPosition += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Fecha Programada:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(this.formatDate(reservationData.fecha_reserva), 60, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Hora:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(reservationData.hora_reserva || 'N/A', 135, yPosition);

    yPosition += 6;

    doc.setFont('helvetica', 'bold');
    doc.text('Número de Personas:', 20, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.text(String(reservationData.numero_personas || 0), 60, yPosition);

    doc.setFont('helvetica', 'bold');
    doc.text('Estado:', 110, yPosition);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(tealColor[0], tealColor[1], tealColor[2]);
    doc.text(
      this.getReservationStatusLabel(reservationData.estado),
      135,
      yPosition
    );

    yPosition += 12;

    // ==================== INFORMACIÓN ADICIONAL ====================
    doc.setDrawColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setLineWidth(0.3);
    doc.setFillColor(lightGray[0], lightGray[1], lightGray[2]);
    doc.rect(20, yPosition, 170, 25, 'FD');

    yPosition += 8;

    doc.setFontSize(10);
    doc.setTextColor(darkColor[0], darkColor[1], darkColor[2]);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMACIÓN IMPORTANTE:', 25, yPosition);

    yPosition += 6;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.text(
      '• Por favor llegue 10 minutos antes de su hora de reserva.',
      25,
      yPosition
    );

    yPosition += 5;

    doc.text(
      '• En caso de no asistir, favor notificar con al menos 2 horas de anticipación.',
      25,
      yPosition
    );

    yPosition += 5;

    doc.text(
      '• Su reserva será mantenida por 15 minutos después de la hora programada.',
      25,
      yPosition
    );

    yPosition += 15;

    // ==================== PIE DE PÁGINA ====================
    doc.setFontSize(8);
    doc.setTextColor(100);
    doc.setFont('helvetica', 'italic');
    doc.text('¡Gracias por su preferencia!', 105, yPosition, {
      align: 'center',
    });

    yPosition += 4;
    doc.text(
      `Documento generado el: ${this.formatDateTime(new Date())}`,
      105,
      yPosition,
      { align: 'center' }
    );

    // ==================== GUARDAR PDF ====================
    const fileName = `Reserva_${reservationData.cedula}_${Date.now()}.pdf`;
    doc.save(fileName);
  }


  private getReservationStatusLabel(status: string): string {
    const statuses: any = {
      PENDIENTE: 'Pendiente',
      CONFIRMADA: 'Confirmada',
      CANCELADA: 'Cancelada',
      COMPLETADA: 'Completada',
    };
    return statuses[status] || status || 'N/A';
  }
}
