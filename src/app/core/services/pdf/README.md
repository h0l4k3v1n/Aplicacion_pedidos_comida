# Generación de PDF para Pedidos y Reservas

## Descripción

Este servicio permite generar automáticamente documentos PDF cuando se crean nuevos pedidos o reservas en el sistema.

## Características de los PDFs

### 📋 PDF de Pedidos

El PDF de pedido incluye:

#### Información del Pedido

- **Número de Orden**: Identificador único del pedido
- **Mesa**: Número de mesa asignada
- **Método de Pago**: Efectivo, Tarjeta o Transferencia
- **Fecha del Pedido**: Fecha y hora de creación
- **Fecha Programada**: Fecha de entrega programada (si aplica)
- **Cliente**: Nombre del cliente (si está disponible)
- **Notas del Cliente**: Observaciones especiales

#### Detalle de Productos

Tabla con:

- Nombre del producto
- Precio unitario
- Cantidad solicitada
- Subtotal por producto

#### Total

- Total general del pedido con formato monetario

### 📅 PDF de Reservas

El PDF de reserva incluye:

#### Datos del Cliente

- **Nombre**: Nombre completo del contacto
- **Cédula**: Número de identificación
- **Teléfono**: Número de contacto
- **Email**: Correo electrónico

#### Detalles de la Reserva

- **Fecha de Registro**: Fecha y hora en que se realizó la reserva
- **Fecha Programada**: Fecha para la cual se reservó
- **Hora**: Hora de la reserva
- **Número de Personas**: Cantidad de comensales
- **Estado**: Estado actual de la reserva (Pendiente, Confirmada, etc.)

#### Información Adicional

- Instrucciones para el cliente
- Políticas de llegada y cancelación

## Diseño de los PDFs

- **Colores**: Verde neón (#00FF41) como color principal, gris oscuro para textos
- **Encabezado**: Logo/título "FOOD ORDER" con línea separadora verde
- **Tabla de productos**: Diseño limpio con filas alternadas
- **Pie de página**: Fecha y hora de generación del documento

## Funcionamiento

### Pedidos

1. **Creación automática**: El PDF se genera automáticamente al crear un pedido exitoso
2. **Descarga inmediata**: El archivo se descarga directamente en el navegador
3. **Nombre del archivo**: `Pedido_[numero_orden]_[timestamp].pdf`

### Reservas

1. **Creación automática**: El PDF se genera automáticamente al crear una reserva exitosa
2. **Descarga inmediata**: El archivo se descarga directamente en el navegador
3. **Nombre del archivo**: `Reserva_[cedula]_[timestamp].pdf`

## Tecnologías Utilizadas

- **jsPDF**: Librería para generación de PDFs
- **jsPDF-AutoTable**: Plugin para crear tablas en PDFs
- **Angular Service**: Servicio inyectable reutilizable

## Ubicación de Archivos

```
src/app/core/services/pdf/
├── pdf-generator.service.ts        # Servicio principal
└── pdf-generator.service.spec.ts   # Tests unitarios
```

## Uso del Servicio

### En Pedidos

El servicio se inyecta automáticamente en `OrderCreateDialogComponent` y se ejecuta al crear un pedido:

```typescript
// El servicio se inyecta en el constructor
constructor(
  private _pdfGenerator: PdfGeneratorService,
  // ... otros servicios
) {}

// Se llama automáticamente después de crear el pedido
this._pdfGenerator.generateOrderPDF(orderDataForPDF);
```

### En Reservas

El servicio se inyecta automáticamente en `ReservationCreateDialogComponent` y se ejecuta al crear una reserva:

```typescript
// El servicio se inyecta en el constructor
constructor(
  private _pdfGenerator: PdfGeneratorService,
  // ... otros servicios
) {}

// Se llama automáticamente después de crear la reserva
this._pdfGenerator.generateReservationPDF(reservationDataForPDF);
```

## Datos Requeridos

### Para Pedidos

El método `generateOrderPDF()` necesita un objeto con la siguiente estructura:

```typescript
{
  numero_orden: string,           // Número de orden
  mesa: string,                   // Mesa
  metodo_pago_preferido: string,  // EFECTIVO | TARJETA | TRANSFERENCIA
  fecha_pedido: Date,             // Fecha de creación
  fecha_entrega_programada: Date, // Fecha programada (opcional)
  notas_cliente: string,          // Notas (opcional)
  cliente_nombre: string,         // Nombre del cliente (opcional)
  items: [                        // Array de productos
    {
      producto: { nombre: string },
      cantidad: number,
      precio_unitario: number,
      notas_item: string
    }
  ],
  total: number                   // Total calculado
}
```

### Para Reservas

El método `generateReservationPDF()` necesita un objeto con la siguiente estructura:

```typescript
{
  cedula: string,                 // Cédula del cliente
  nombre_contacto: string,        // Nombre completo
  telefono_contacto: string,      // Teléfono
  email_contacto: string,         // Email
  fecha_registro: Date,           // Fecha en que se realizó la reserva
  fecha_reserva: string,          // Fecha programada (YYYY-MM-DD)
  hora_reserva: string,           // Hora de la reserva
  numero_personas: number,        // Número de comensales
  estado: string                  // PENDIENTE | CONFIRMADA | CANCELADA | COMPLETADA
}
```

## Ventajas

✅ **Automático**: No requiere intervención del usuario  
✅ **Completo**: Incluye toda la información relevante  
✅ **Profesional**: Diseño limpio y organizado  
✅ **Portable**: PDF estándar compatible con cualquier visor  
✅ **Trazabilidad**: Registro permanente de cada operación  
✅ **Dual**: Soporta tanto pedidos como reservas

## Mejoras Futuras

- [ ] Agregar logo personalizado del restaurante
- [ ] Código QR con información del pedido/reserva
- [ ] Opción de envío por email automático
- [ ] Impresión automática en impresora térmica
- [ ] Múltiples idiomas
- [ ] Firma digital del cliente
- [ ] Integración con sistema de notificaciones
- [ ] Plantillas personalizables

---

**Nota**: Los PDFs se generan incluso si hay errores de red después de crear el pedido/reserva, garantizando que siempre haya un registro de la operación creada.
