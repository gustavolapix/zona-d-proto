## CONTEXTO:

Zona D es el portal de administración de PRIMAX. Es un ecosistema en el que conviven diferentes modulos de gestion especificados para diferentes tipos de usuarios y diferentes tipos de proyectos y areas.

Acualmente se esta buscando generar un nuevo diseño de UX y UI para la plataforma.

El primer modulo a tratar es el modulo de Operadores. 

Primax tiene una estructura de datos especifica dentro de su plataforma, esta responde a las necesidades de administrar la data de la empresa

Se maneja de la siguiente manera:

Operadores:  Empresa que maneja las razones sociales
Razón Social: Entidad que pertenece a una razón social
EDS: Estacion/es de servicio que pertenecen a una Razón Social

Un operador tiene drelaciones de uno a muchos con las razones sociales y a su ves las razones sociales tienen relacion uno a muchos con las EDS.

Existe un caso de uso mayoritario en el cual Un Operador, Una razon social y una EDS son lo mismo a nivel fisico pero en el sistema esta separado. A este caso lo llmamos Single Site, te doy un ejemplo:

En un caso normal (Donde existen las relaciones uno a muchos):

Operador: Districar LM
Razones sociales: RAMIRO HERNANDEZ SAS, MOTORLUZ SAS
EDS por Razon Social:

RAMIRO HERNANDEZ SAS: PRIMAX MONTEVIDEO SAS, PRIMAX EXPO SAS
MOTORLUZ SAS: EDS ENEBA, EDS PLAYCRAZY

En el caso de un SingleSite seria:

Operador: Districar LM
Razones sociales: Districar LM
EDS por Razon Social: Districar LM

## Estructura de datos de un Operador

Cada operador tiene: 
- Nombre
- N° de Razones Sociales
- N° de Estaciones
- N° de Usuarios relacionados a la Razon social
- Estado
- Fecha de Creación del Operador

Un operador tiene las siguientes acciones y diparan los siguientes eventos

### Acciones:

#### Crear un nuevo operador

- Abre un modal donde se muestra un formulario, este formulario tendra un input de nombre de operador y una lista de select para agregar o crear razones sociales

##### Subacciones
- Crear operador -› Crea el operador
- Volver -› Vuelve al Dashboard de operadores

#### Desactivar operador
- Abre un modal donde se muestra un Titulo y un texto de apoyo

##### Subacciones
- Desactivar operador -› Desactiva el operador
- Volver -› Vuelve al Dashboard de operadores

#### Eliminar un operador

- Abre un modal donde se muestra un formulario, este formulario tendra un Titulo, un texto de apoyo y un input donde el usuaro tendrá que introducir el nombre del operador para poder elimniar el operador

##### Subacciones
- Eliminar operador -› CElimina el operador
- Volver -› Vuelve al Dashboard de operadores

#### Editar un operador

- Abre un modal donde se muestra un formulario con todos los campos que se pueden editar

##### Subacciones
- Guardar operador -› Guarda los cambios del operador
- Volver -› Vuelve al Dashboard de operadores

#### Ver detalle de un operador

- Abre un panel lateral con toda la información del operador, incluido la lista de razones sociales y los usuarios relacionados junto con una opcion para ver el perfil de ese usuario

##### Subacciones
- Editar, Eliminar y Desactivar
- Volver -› Vuelve al Dashboard de operadores


## Estructura de datos de una razón social

Cada Razon social tiene: 
- Nombre
- NIT
- Estado
- Ciudad
- Departamento
- Delegados
- Operador

Un razon social tiene las siguientes acciones y diparan los siguientes eventos

### Acciones:

    Crear, Editar, eliminar, Añadir Estación, Desactivar

## Estructura de datos de una EDS
Cada EDS tiene: 
- Nombre
- PBL
- Correo
- Teléfono
- Dirección
- Coordenadas
- Área
- Área TM
- Área comercial
- Gestor de campaña (TM)
- TM líder
- Cantidad de vendedores
- Cantidad de canopies
- Estado
- Ciudad
- Razón social
- Operador
- Programa Afiliado

Un EDS tiene las siguientes acciones y disparan los siguientes eventos

### Acciones:

    Crear EDS, Editar EDS, eliminar EDS, Desactivar EDS, Ver EDS


## Páginas y Modales del Modulo

### Dashboard - Operadores

#### Componentes
    - Cards de métricas globales con Total de operadores, Total de Razones Sociales, Total de EDS
    - Datos de la estructura de datos de un Operador
    - Barra de accesibilidad: Barra de busqueda que abre un modal interno de previsualización de resultados para buscar Operadores por nombre, Razones sociales por Nombre y Nit, EDS por nombre y PBL
    - Lista de operadores estilo tabla o Grid donde cada item es un dropdown que despliega un sidebar (Dashboard Razon Social) de 85% de la pantalla desde la derecha con la razon social y toda la información

    -  En caso de ser un single site el sidebar sera el Single Site

### Dashboard - Razón Social

#### Componentes
    - Cards de métricas globales con Total de EDS asignadas, EDS Activas, EDS Inactivas
    - Datos de la estructura de datos de una Razon social
    - Barra de accesibilidad: Barra de busqueda que abre un modal interno de previsualización de resultados para buscar Operadores por nombre, Razones sociales por Nombre y Nit, EDS por nombre y PBL
    - Lista de EDS estilo tabla donde cada item es un dropdown que despliega un sidebar con la EDS (Dashboard EDS) y toda la información

### Dashboard - EDS    

#### Componentes
    - Cards de métricas globales con Total de EDS asignadas, EDS Activas, EDS Inactivas
    - Datos de la estructura de datos de una EDS
    - Programas afiliados con opcion de redirigir al programa para verlo y administrarlo

### Single Site 

#### Componentes
    - Cards de métricas globales con Cantidad de campañas activas
    - Datos de la estructura de datos de una Razon social
    - COntenedor interno con los Datos de la estructura de datos de una EDS
    - Programas afiliados con opcion de redirigir al programa para verlo y administrarlo  