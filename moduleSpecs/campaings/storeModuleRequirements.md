# Documento de Requerimientos Funcionales — Módulo Tienda

## 1. Propósito del Módulo

El **Módulo de Tienda** abarca tanto la experiencia de compra del usuario/cliente (*Front*) como la gestión administrativa interna de órdenes, inventario y envíos. Permite explorar productos, gestionar un carrito, diligenciar datos de compra/orden, y administrar el ciclo de vida de órdenes, productos y tarifas de envío.

## 2. Tipificación General

* **Páginas / Vistas tipificadas:**

  1. `Dashboard · Tienda` (Vista administrativa de resumen de ventas/ingresos, órdenes y exportación).

  2. `Inventario · Tienda` (Vista administrativa de métricas de catálogo, búsqueda de SKU y gestión de productos).

  3. `Envíos · Tienda` (Vista administrativa de métricas de envíos y listado/administración de opciones o tarifas de envío).

  4. `Front · Tienda` (Vista pública/cliente del catálogo de productos para agregar al carrito).

  5. `Carrito · Tienda` (Vista intermedia de revisión del carrito de compras y navegación hacia el formulario de orden).

  6. `Formulario · Tienda` (Vista de captura de datos del cliente/envío, resumen de compra y creación de orden).

* **Modales / Pop-Ups tipificados:**

  * **Gestión de Órdenes:** `Pop Up · Detalle de orden`, `Pop Up · Editar orden`, `Pop Up · Eliminar orden`.

  * **Gestión de Inventario / Productos:** `Pop Up · Crear producto`, `Pop Up · Editar producto`, `Pop Up · Eliminar orden` *(etiquetado en el diagrama con texto de confirmación de eliminación de producto; ver nota de revisión)*.

  * **Gestión de Envíos:** `Pop Up · Crear envío`, `Pop Up · Editar envío`, `Pop Up · Eliminar envío`.

* **Acciones tipificadas:**

  * **Navegación y Apertura de Modales:** Apertura de detalle/edición/eliminación de órdenes, creación/edición/eliminación de productos o envíos, apertura del carrito e ir al formulario.

  * **Creación y Edición:** Creación y actualización de órdenes, productos y envíos.

  * **Eliminación / Cancelación:** Eliminación de órdenes, productos o envíos, y cancelación/cierre de acciones en modales.

  * **Carrito y Compra:** Agregar al carrito y crear orden desde el formulario.

  * **Exportación:** Descarga/exportación de reportes desde el dashboard.

> *Notas de revisión del mapa de información (por baja resolución en etiquetas finas):*
>
> * En el bloque de **Productos**, el modal de eliminación figura rotulado como `Pop Up · Eliminar orden`, pero su pregunta interna corresponde a eliminar un producto (`¿Seguro que deseas eliminar el producto?`). Se recomienda estandarizar el título a `Pop Up · Eliminar producto`.
>
> * Algunas etiquetas de `Card`, `Text`, `Input`, `Select` y `Button` presentan baja legibilidad en el mapa; se documentan según el contexto de cada bloque y flujo de flechas, dejando marcadas las validaciones de texto exacto.

## 3. Especificación por Página y Modal (Administración)

### 3.1. Página: `Dashboard · Tienda`

Vista administrativa para supervisar indicadores generales de la tienda, exportar información y gestionar órdenes.

#### Bloques, Componentes y Acciones

1. **Métricas (`Card`)**

   * Indicadores resumidos de desempeño de la tienda (por ejemplo: ventas/ingresos, órdenes/transacciones, ticket promedio o totales asociados a la operación).

2. **Exportación / Acciones generales**

   * Acciones de exportación de datos (por ejemplo: descargar/exportar reporte de órdenes o ventas).

3. **Listado / Tabla de Órdenes**

   * Campos/columnas de resumen de cada orden (identificador/código, cliente, estado, fecha, total, entre otros).

   * **Acción:** Ver detalle de orden -> Abre `Pop Up · Detalle de orden`.

   * **Acción:** Editar orden -> Abre `Pop Up · Editar orden`.

   * **Acción:** Eliminar orden -> Abre `Pop Up · Eliminar orden`.

### 3.2. Modal: `Pop Up · Detalle de orden`

Muestra la información completa de una orden seleccionada y permite acceder a su edición o eliminación.

* **Datos del cliente / facturación:** Nombre completo, Razón social, NIT, Correo electrónico, Celular, Ciudad, Departamento, Dirección.

* **Datos de la orden / seguimiento:** Estado, Fecha/registro, ID/código, Datos de envío/entrega o notas asociadas.

* **Resumen de ítems / montos:** Productos, Total por producto, Subtotal, Envío, Total.

* **Acciones:**

  * Editar orden -> Abre `Pop Up · Editar orden`.

  * Eliminar orden -> Abre `Pop Up · Eliminar orden`.

### 3.3. Modal: `Pop Up · Editar orden`

Permite modificar la información de una orden existente y guardar o cancelar los cambios.

* **Campos editables (`Input` / `Select`):** Datos de contacto/facturación (Nombre completo, Razón social, NIT, Correo electrónico, Celular, Ciudad, Departamento, Dirección), datos de entrega/ubicación y valores/cantidades o estado de la orden.

* **Resumen / Totales:** Productos, Total por producto, Subtotal, Envío, Total.

* **Acciones:**

  * Guardar cambios de la orden -> Persiste la actualización de la orden.

  * Cancelar / Cerrar -> Cierra el modal sin guardar cambios (o regresa al detalle según flujo).

### 3.4. Modal: `Pop Up · Eliminar orden`

Solicita confirmación antes de eliminar definitivamente una orden.

* **Mensaje:** Texto de confirmación de eliminación de la orden.

* **Acciones:**

  * Cancelar -> Cierra el modal sin eliminar (puede retornar a `Pop Up · Detalle de orden` según flujo).

  * Eliminar orden -> Ejecuta la eliminación definitiva de la orden.

### 3.5. Página: `Inventario · Tienda`

Vista administrativa para controlar el catálogo de productos, buscar referencias y gestionar el inventario.

#### Bloques, Componentes y Acciones

1. **Métricas (`Card`)**

   * Indicadores clave del inventario (por ejemplo: total de productos, productos activos/disponibles, alertas de stock o métricas de catálogo).

2. **Búsqueda y Listado de Productos**

   * Campo de búsqueda (`Input` de filtro/búsqueda por nombre, SKU o referencia).

   * Campos de cada ítem/fila (`Field`): Imagen, Nombre, Estado, Precio (y atributos asociados).

   * **Acción:** Crear producto -> Abre `Pop Up · Crear producto`.

   * **Acción:** Editar producto -> Abre `Pop Up · Editar producto`.

   * **Acción:** Eliminar producto -> Abre el modal de confirmación de eliminación de producto.

### 3.6. Modales de Productos (`Pop Up · Crear producto`, `Pop Up · Editar producto`, Eliminación)

* **`Pop Up · Crear producto`:**

  * Campos (`Input` / `Checkbox`): Nombre / descripción, Precio, SKU / código, Estado, `Checkbox · Producto destacado`, Datos/detalle de producto (y campos adicionales del formulario).

  * **Acciones:** Crear producto (guarda nuevo producto) y Cancelar (cierra el modal).

* **`Pop Up · Editar producto`:**

  * Campos (`Input` / `Checkbox`): Nombre / descripción, Precio, SKU / código, Estado, `Checkbox · Producto destacado`, Datos/detalle de producto.

  * **Acciones:** Guardar cambios de producto y Cancelar.

* **Modal de Eliminación de Producto:**

  * Mensaje de confirmación para eliminar el producto.

  * **Acciones:** Cancelar y Eliminar producto.

### 3.7. Página: `Envíos · Tienda`

Vista administrativa para consultar indicadores de envíos y administrar las configuraciones/opciones de envío.

#### Bloques, Componentes y Acciones

1. **Métricas (`Card`)**

   * Indicadores resumidos de envíos (por ejemplo: total de envíos/tarifas configuradas, envíos activos o métricas operativas).

2. **Listado / Configuración de Envíos**

   * Campos/ítems de envío (`Field` / datos): Rango/origen/destino o tipo de envío, Costo/tarifa, Estado, Tiempo estimado de entrega.

   * **Acción:** Crear envío -> Abre `Pop Up · Crear envío`.

   * **Acción:** Editar envío -> Abre `Pop Up · Editar envío`.

   * **Acción:** Eliminar envío -> Abre `Pop Up · Eliminar envío`.

### 3.8. Modales de Envíos (`Pop Up · Crear envío`, `Pop Up · Editar envío`, `Pop Up · Eliminar envío`)

* **`Pop Up · Crear envío`:** Campos de configuración de envío (ubicación/zona/ciudad, costo/tarifa, tiempo estimado, estado) y acciones para **Crear envío** o **Cancelar**.

* **`Pop Up · Editar envío`:** Campos editables de configuración de envío y acciones para **Guardar cambios** o **Cancelar**.

* **`Pop Up · Eliminar envío`:** Mensaje de confirmación y acciones para **Cancelar** o **Eliminar envío**.

## 4. Especificación por Página (Front / Compra)

### 4.1. Página: `Front · Tienda`

Vista orientada al comprador para explorar los productos disponibles y añadirlos al carrito.

* **Catálogo / Tarjeta de producto:** Imagen, Nombre/título, Descripción, Precio.

* **Acción:** Agregar al carrito -> Añade el producto al carrito y permite continuar comprando o ir al carrito.

* **Acción:** Ver carrito / Ir al carrito -> Navega a `Carrito · Tienda`.

### 4.2. Página: `Carrito · Tienda`

Vista de revisión de productos agregados antes de diligenciar los datos de compra.

* **Detalle del carrito:** Productos agregados, Cantidad por producto, Subtotal, Envío, Total.

* **Acción:** Continuar comprando / Volver a la tienda -> Regresa a `Front · Tienda`.

* **Acción:** Ir al formulario / Continuar con la orden -> Navega a `Formulario · Tienda`.

### 4.3. Página: `Formulario · Tienda`

Vista de captura de datos del comprador y de entrega, revisión final del pedido y generación de la orden.

* **Datos del comprador / facturación (`Input` / `Select`):** Nombre completo, Razón social, NIT, Correo electrónico, Celular, Ciudad, Departamento, Dirección.

* **Datos de envío (`Input` / `Select`):** Ciudad, Departamento, Dirección, Indicaciones/observaciones adicionales.

* **Resumen de la orden:** Productos, Cantidad por producto, Subtotal, Envío, Total.

* **Acción:** Crear orden -> Valida los datos, registra la orden en el sistema y dispara el flujo de confirmación/seguimiento.

## 5. Matriz Resumen de Flujos y Acciones

| Origen | Acción / Disparador | Destino / Efecto | 
| ----- | ----- | ----- | 
| `Dashboard · Tienda` | Ver detalle de orden | Abre `Pop Up · Detalle de orden` | 
| `Dashboard · Tienda` / `Pop Up · Detalle de orden` | Editar orden | Abre `Pop Up · Editar orden` | 
| `Dashboard · Tienda` / `Pop Up · Detalle de orden` | Eliminar orden | Abre `Pop Up · Eliminar orden` | 
| `Inventario · Tienda` | Crear producto | Abre `Pop Up · Crear producto` | 
| `Inventario · Tienda` | Editar producto | Abre `Pop Up · Editar producto` | 
| `Inventario · Tienda` | Eliminar producto | Abre modal de confirmación de eliminación de producto | 
| `Envíos · Tienda` | Crear envío | Abre `Pop Up · Crear envío` | 
| `Envíos · Tienda` | Editar envío | Abre `Pop Up · Editar envío` | 
| `Envíos · Tienda` | Eliminar envío | Abre `Pop Up · Eliminar envío` | 
| `Front · Tienda` | Agregar al carrito / Ir al carrito | Actualiza carrito y/o navega a `Carrito · Tienda` | 
| `Carrito · Tienda` | Continuar comprando / Ir al formulario | Vuelve a `Front · Tienda` o avanza a `Formulario · Tienda` | 
| `Formulario · Tienda` | Crear orden | Genera y registra la nueva orden | 

### Requerimientos Transversales Sugeridos

* **Validación de formularios y cálculos:** Validar campos obligatorios y formatos (correo, NIT/documento, teléfono, valores numéricos positivos) en creación/edición de órdenes, productos, envíos y en `Formulario · Tienda`; recalcular `Subtotal`, `Envío` y `Total` de forma consistente.

* **Integridad de inventario y órdenes:** Definir qué ocurre con el stock/disponibilidad de productos al crear, editar o eliminar una orden, y qué ocurre si se intenta eliminar un producto o envío asociado a órdenes existentes.

* **Permisos y trazabilidad:** Restringir las vistas y acciones administrativas (`Dashboard · Tienda`, `Inventario · Tienda`, `Envíos · Tienda` y sus modales) a roles autorizados, manteniendo trazabilidad de cambios y eliminaciones.