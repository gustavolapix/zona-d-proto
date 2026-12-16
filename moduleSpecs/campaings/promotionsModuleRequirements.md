# Documento de Requerimientos Funcionales — Módulo Promocional

## 1. Propósito del Módulo
El **Módulo Promocional** centraliza el seguimiento, análisis y exportación de información operativa y comercial vinculada a campañas promocionales, registro y comportamiento de usuarios, y gestión/canje de códigos en Estaciones de Servicio (EDS).

---

## 2. Tipificación General
- **Páginas / Vistas tipificadas:**
  1. `Dashboard · Promocional` (Vista ejecutiva y comparativa de desempeño promocional y EDS).
  2. `Usuarios · Promocional` (Vista de análisis de base de usuarios, origen de registros y atribución).
  3. `Códigos · Promocional` (Vista de ciclo de vida de códigos, ritmo de canjes, intensidad de uso y ranking de usuarios).

- **Acciones tipificadas:**
  - **Filtrado (`Filtrar` / `Filtrar por Atribución`):** Aplica criterios de segmentación y/o rango temporal sobre las métricas, gráficos y listados asociados.
  - **Exportación (`Exportar excel` / `Descargar archivo de Excel` / `Exportar a Excel (CSV)`):** Genera y descarga reportes tabulares con la información correspondiente a la sección o conjunto de datos.
  - **Visualización / Consulta (`Card`, `Gauge`, `Bar chart`, `Pie chart`, `Area chart`, `Line chart`, `Field`, `Text`):** Expone indicadores clave (KPIs), tendencias, distribuciones y campos descriptivos.

> *Nota de revisión del mapa de información:* En la sección **Códigos · Promocional -> Canjes por día**, aparecen dos elementos consecutivos etiquetados como `Line chart · Canjes acumulados` debajo de `Area chart · Canjes por día`. Se documentan tal como figuran en el diagrama, sugiriendo validar si uno corresponde a una métrica/serie distinta (por ejemplo, entregas acumuladas o proyección).

---

## 3. Especificación por Página

### 3.1. Página: `Dashboard · Promocional`
Vista orientada al monitoreo general de canjes, cobertura de EDS, adopción de usuarios y comparativas interanuales.

#### Bloques y Componentes
1. **Métricas**
   - `Card · EDS con canjes`: Muestra el número de EDS que registran canjes promocionales.
   - `Card · Usuarios registrados`: Muestra el total de usuarios registrados.
   - `Card · Cupones canjeados`: Muestra el total de cupones/códigos canjeados.

2. **Filtros**
   - `Select · Área`
   - `Select · Grupo de estaciones`
   - `Select · Razón social`
   - `Select · TM líder`
   - `Select · Campaña`
   - `Select · Origen`
   - `Select · Medio`
   - **Acción:** `Button · Filtrar` — Aplica los filtros seleccionados a las visualizaciones correspondientes del dashboard.

3. **Gráficos**
   - `Gauge · Porcentaje de canjeados`: Indicador de avance/proporción de canjes.
   - `Gauge · EDS activas`: Indicador de proporción o estado de EDS activas.
   - `Pie chart · Métodos de canje`: Distribución porcentual/numérica según el método de canje.

4. **Comparativo de usuarios**
   - `Bar chart · Usuarios diarios vs. año anterior`: Comparativa diaria de usuarios frente al mismo periodo del año anterior.
   - `Bar chart · Canjes diarios vs. año anterior`: Comparativa diaria de canjes frente al mismo periodo del año anterior.
   - **Acción:** `Button · Descargar archivo de Excel` — Exporta los datos del bloque comparativo en formato Excel.

---

### 3.2. Página: `Usuarios · Promocional`
Vista enfocada en la composición de los usuarios, canales de adquisición, cohortes por fecha y atribución por campaña.

#### Bloques y Componentes
1. **Métricas**
   - `Card · Total de usuarios`
   - `Card · Nuevos usuarios`
   - `Card · Antiguos usuarios`
   - `Card · Usuarios sin códigos`

2. **Filtros**
   - `Date range · Fecha inicial / fecha final`: Selección de rango de fechas.
   - `Text · Fecha y hora de corte`: Campo de texto/referencia para fecha y hora de corte.
   - **Acción:** `Button · Filtrar` — Aplica los filtros de fecha y corte a las métricas y gráficos asociados.

3. **Origen de usuarios registrados**
   - `Bar chart · Registros diarios por origen (Website /...)`: Serie diaria de registros segmentada por canal/origen (p. ej., Website u otros orígenes).
   - **Acción:** `Button · Exportar excel` — Descarga el reporte de registros por origen en formato Excel.

4. **Filtros - Atribución**
   - `Select · Campaña`
   - `Select · Origen`
   - `Select · Medio`
   - **Acción:** `Button · Filtrar` — Filtra los datos de atribución según campaña, origen y medio.

5. **Atribuciones (`Lista · Lista de atribuciones`)**
   - `Select · Atribución (Campaña)`: Selector/criterio de atribución por campaña dentro de la lista.
   - Campos de la lista (`Field`):
     - `Field · Canal`
     - `Field · Registros`
     - `Field · Con canje`
     - `Field · Canjes`
     - `Field · Canjes / usuario`
     - `Field · Activación (%)`
   - **Acción:** `Button · Filtrar por Atribución` — Ejecuta el filtrado específico de la tabla/lista de atribuciones.

---

### 3.3. Página: `Códigos · Promocional`
Vista dedicada al control de emisión y redención de códigos, evolución temporal de canjes, recurrencia de uso y ranking de usuarios más activos.

#### Bloques y Componentes
1. **Métricas**
   - `Card · Códigos Entregados`
   - `Card · Códigos Canjeados`
   - `Card · Códigos Sin canjear`
   - `Card · Pico Diario de Código`

2. **Filtros**
   - `Select · Área`
   - `Select · Grupo de estaciones`
   - `Select · Razón social`
   - `Select · TM líder`
   - `Select · Campaña`
   - `Select · Origen`
   - `Select · Medio`
   - **Acción:** `Button · Filtrar` — Aplica los criterios de segmentación a los indicadores y gráficos de códigos.

3. **Canjes por día**
   - `Area chart · Canjes por día`: Evolución diaria de canjes con gráfico de área.
   - `Line chart · Canjes acumulados`: Curva acumulada de canjes.
   - `Line chart · Canjes acumulados` *(segunda instancia en diagrama)*: Curva/serie adicional en bloque de canjes por día (sujeta a confirmación de alcance).

4. **Intensidad de Uso**
   - `Card · Códigos por persona`
   - `Card · Usuarios sobre el promedio`

5. **Usuarios Top (`Lista · Usuarios con más canjes`)**
   - Campos de la lista (`Field`):
     - `Field · Posición (#)`
     - `Field · Nombre`
     - `Field · Documento`
     - `Field · EDS asociada`
     - `Field · TM`
     - `Field · Códigos`
   - **Acción:** `Button · Exportar a Excel (CSV)` — Exporta el listado de usuarios top (en el diagrama figura la etiqueta `Exportar a Excel (CSV)`, por lo que conviene definir si el entregable real es `.xlsx` o `.csv`).

---

## 4. Matriz Resumen de Acciones y Requerimientos Transversales

| Página | Acción / Botón | Alcance / Comportamiento Esperado |
| :--- | :--- | :--- |
| `Dashboard · Promocional` | `Button · Filtrar` | Actualiza métricas y gráficos según Área, Grupo de estaciones, Razón social, TM líder, Campaña, Origen y Medio. |
| `Dashboard · Promocional` | `Button · Descargar archivo de Excel` | Descarga los datos del comparativo diario de usuarios y canjes vs. año anterior. |
| `Usuarios · Promocional` | `Button · Filtrar` | Aplica rango de fechas (`Fecha inicial / fecha final`) y `Fecha y hora de corte`. |
| `Usuarios · Promocional` | `Button · Exportar excel` | Descarga los registros diarios por origen. |
| `Usuarios · Promocional` | `Button · Filtrar` (en *Filtros - Atribución*) | Filtra por `Campaña`, `Origen` y `Medio`. |
| `Usuarios · Promocional` | `Button · Filtrar por Atribución` | Aplica el filtro sobre el listado de atribuciones. |
| `Códigos · Promocional` | `Button · Filtrar` | Aplica los filtros organizacionales, de campaña y de canal/medio sobre códigos. |
| `Códigos · Promocional` | `Button · Exportar a Excel (CSV)` | Exporta el ranking de `Usuarios Top` (`Usuarios con más canjes`). |

### Requerimientos Transversales Sugeridos
- **Estados vacíos y de carga:** Mostrar indicadores de carga mientras se consultan métricas/gráficos y estados vacíos claros cuando un filtro no arroje resultados.
- **Permisos y privacidad:** Validar roles de usuario para el acceso a datos sensibles en `Usuarios Top` (como `Documento` o `Nombre`) y a las descargas masivas.
- **Consistencia de formatos:** Definir reglas de redondeo para porcentajes (`Activación (%)`, `Porcentaje de canjeados`), promedios (`Canjes / usuario`, `Códigos por persona`) y formato de fecha/hora (`Fecha y hora de corte`).