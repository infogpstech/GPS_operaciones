# GOS-DATA-169-R4 — Diseño del panel administrador configurable
Fecha: 2026-12-07
Estado: DISEÑO FUNCIONAL/TÉCNICO — NO IMPLEMENTADO

## 1. Objetivo

Crear un panel de administración operativo para gestionar catálogos y perfiles de GOS sin modificar código. Mantenerlo separado de la consola de desarrollador existente. El diseño respeta ownership aprobado: GOS-Admin es fuente de verdad de usuarios/perfiles, técnicos, sectores, roles/permisos UI y asignaciones temporales; GOS-Auth gestiona credenciales.

## 2. Situación actual verificada

- index.html carga la aplicación principal y main.js.
- main.js mantiene RBAC por arrays de nombres en el objeto RBAC y listas fijas en renderUserFormModal: roles y sectores.
- El enlace Administración se muestra mediante comparación de cadenas de rol; no se encontró un contrato dinámico de permisos UI.
- migracion.html está rotulado «Módulo de Migración y Consola Técnica» / «Consola de Desarrollador». Debe conservarse como área separada; no trasladar operaciones de personal a esta consola.
- GOS-Admin/GOS-Auth aún no están implementados como contratos completos en el frontend; api-config.js conserva rutas legacy AUTH/USERS/WRITE/FEEDBACK que deben retirarse en H-101, no reutilizarse como fuente de verdad.
- No se puede conectar la UI nueva a endpoints inexistentes ni inventar URLs. F-33/Gate 0 continúan sin liberar.

## 3. Estructura propuesta del panel administrador

### 3.1 Usuarios y perfiles
- Listado de usuarios GOS con búsqueda y filtros.
- Alta/edición/desactivación de perfiles.
- Asignación de RoleID configurable.
- Proyección de datos operativos sin campos de credenciales.
- Credenciales se crean/cambian exclusivamente mediante GOS-Auth; nunca exponer hash o contraseña.

### 3.2 Técnicos
- CRUD de perfiles operativos de técnico, vinculados obligatoriamente a una cuenta de usuario GOS.
- Identificación operativa por TecnicoID estable; el vínculo de acceso se realiza mediante UsuarioID obligatorio y único (relación 1:1).
- Toda cuenta vinculada a un perfil técnico debe tener asignado el rol Tecnico mediante RoleID del catálogo GOS-Admin; todo usuario con ese rol debe tener exactamente un perfil técnico.
- Alta de técnico: crear perfil de usuario en GOS-Admin, crear credenciales mediante GOS-Auth y registrar perfil Tecnicos con UsuarioID, usando operación coordinada idempotente y recuperación ante fallos parciales.
- Datos de disponibilidad y sector base desde GOS-Admin.
- Renombrar un técnico no altera órdenes, firmas, indisponibilidad ni historial; las relaciones usan TecnicoID.
- Desactivar/baja lógica debe conservar el vínculo y el historial; no permitir que una cuenta pierda el rol Tecnico ni que el perfil quede huérfano sin un flujo explícito de retiro coordinado.

### 3.3 Divisiones / sectores
- CRUD de Sectores desde persistencia GOS.
- Campos de nombre, estado y metadatos geográficos opcionales.
- Desactivación conserva relaciones e historial; no borrado físico de entidades referenciadas.
- Sectores nuevos se reflejan en formularios, agenda, filtros, asignaciones y mapas sin desplegar código.
- No usar un centro geográfico de otro sector si faltan coordenadas.

### 3.4 Roles y permisos de interfaz
- CRUD de roles mediante RoleID; nombre editable.
- Matriz de permisos UI por módulo/acción.
- Asignación de roles a usuarios desde este panel.
- No codificar nombres o alias de roles para decidir acceso; la UI consume IDs y configuración desde GOS-Admin.
- La matriz solo organiza visibilidad/acciones frontend; no añade RBAC, middleware ni autorización por rol/sector en backend.
- Administrador y desarrollador se mantienen como perfiles distintos y áreas separadas. No compartir privilegios automáticamente.

### 3.5 Asignaciones temporales D25
- Formulario de asignación temporal con sujeto técnico identificado por TecnicoID, sector destino, fecha inicio/fin y motivo.
- La FK del sujeto es TecnicoID; nunca UsuarioID. La asignación sobrevive a cambios de username o credenciales.
- Vista de vigentes, programadas e históricas.
- Cierre anticipado con motivo y fecha/hora.
- Validación de no solapamiento, sector base requerido y error explícito ante ambigüedad.
- Sector efectivo calculado por fecha; no se necesita un trigger para restaurar el sector base.
- La FK del sujeto permanece condicionada a D26.

## 4. Navegación y separación de perfiles

- El panel administrador se integra en la aplicación principal como área administrativa de GOS-Admin.
- La consola de desarrollador sigue siendo migracion.html y conserva herramientas técnicas; no incluir allí CRUD de personal ni catálogos.
- El acceso a cada área se configura con RoleID/permisos de UI, no con comparaciones de nombres.
- No se inventa un rol inicial ni un procedimiento de bootstrap privilegiado. El origen de la primera configuración de administrador/desarrollador debe definirse en el diseño de bootstrap de DATA-171/F-33, sin usar cuentas externas.

## 5. Contratos de UI requeridos

Operaciones conceptuales, sujetas a ServiceRouter y DATA-170:
- getAdminCatalogs: sectores, roles, permisos UI y técnicos.
- getAdminUsers / saveAdminUser / deactivateAdminUser.
- saveSector / deactivateSector.
- saveTechnician / deactivateTechnician.
- saveRole / saveRolePermissions / assignUserRole.
- getTemporarySectorAssignments / createTemporarySectorAssignment / closeTemporarySectorAssignment.

Estos nombres son propuestas de interfaz, no endpoints existentes. El panel no debe invocar rutas hasta que ServiceRouter y contratos de ownership estén aprobados y versionados.

## 6. Criterios de aceptación

1. Crear una división desde Admin y verla en todos los selectores operativos sin modificar código.
2. Desactivar una división: no aparece para nuevas asignaciones, pero sus relaciones históricas se conservan.
3. Crear/renombrar/desactivar un técnico sin romper referencias por TecnicoID.
4. Crear un rol y configurar permisos UI sin editar arrays en main.js.
5. Asignar un rol a un usuario desde Admin; la consola de desarrollador sigue siendo independiente.
6. Un administrador no obtiene privilegios de desarrollador ni viceversa por alias.
7. La UI no muestra contraseñas ni hashes y no consulta Users de GPSpedia.
8. Asignaciones D25 cumplen no solapamiento y retorno al sector base.
9. Catálogos vacíos se muestran vacíos; no se insertan nombres, divisiones ni capacidad ficticios.
10. La ausencia de endpoints/configuración muestra un estado explícito, no fallback a AUTH/USERS/WRITE/FEEDBACK.

## 7. Dependencias y bloqueos

- DATA-169-R2: D26 aprobada; relación obligatoria Técnico↔Cuenta GOS 1:1, rol Tecnico requerido y FK temporal por TecnicoID. R2 sigue en revisión de contratos, IDs, constraints y flujo coordinado.
- DATA-169-R3: inventario de fuentes completado; eliminación de hardcodes y migración permanecen pendientes.
- DATA-170: SchemaRegistry v1 y contratos de tipos/constraints.
- DATA-171: bootstrap inicial de roles/perfiles sin cuentas externas.
- H-101/GOS-RV-045: retirar rutas legacy de Users/AUTH/WRITE/FEEDBACK y completar GOS-Admin/GOS-Auth.
- Gate 0/F-33: no liberados; no deployment ni datos reales.

## 8. Dictamen

R4 queda diseñado a nivel de pantallas, responsabilidades y contratos conceptuales, pero no implementado. No modificar main.js para agregar paneles hasta cerrar modelo, ServiceRouter y bootstrap. D26 ya está resuelta; R2 continúa con revisión de contratos y esquema antes de avanzar a DATA-170.


## 9. Actualización tras aprobación D26 y contraste con runtime (2026-12-07)

### Contrato de panel confirmado
- Todo perfil Tecnicos se crea asociado a una cuenta GOS con rol Tecnico; UsuarioID obligatorio/único.
- TecnicoID es la clave operativa y la FK de Asignaciones_Temporales_Sector.
- El panel de técnicos debe orquestar el alta coordinada Admin/Auth y no exponer credenciales.
- El catálogo Roles y los permisos de UI siguen siendo configurables; no se codifica el nombre/ID en consumidores.

### Brecha verificada en el runtime actual
- services/gos/gos-core.js aún tiene handlers de usuarios que leen/escriben la hoja Users externa de GPSpedia; no se deben reutilizar. H-101/GOS-RV-045 sigue abierto.
- La hoja Tecnicos actual se inicializa con columnas ID, Nombre, Lat, Lng, UltimaAct, Sector; no contiene UsuarioID ni SectorBaseID.
- El backend no contiene referencias a UsuarioID, TecnicoID, SectorBaseID ni Asignaciones_Temporales_Sector.
- handleAutoAssignTechnical y varias órdenes conservan nombres visibles de técnicos, no TecnicoID.
- main.js envía AppState.user.ID como tecnicoId para ubicación; el handler compara contra Tecnicos.ID. Esta convención heredada no constituye contrato válido para el modelo aprobado.
- main.js mantiene listas hardcodeadas de roles y sectores y un formulario de usuario acoplado a GOS_CORE; no representa el futuro panel Admin configurable.

**Dictamen:** diseño R4 actualizado, pero no implementado. No cambiar esos handlers ni crear tablas en el monolito GOS_CORE: la implementación depende de los contratos y servicios propietarios GOS-Admin/GOS-Auth, DATA-169, F-33 y Gate 0. Mantener CATALOG read-only y no consultar Users externo.


## 10. Decisión D27 — un rol por cuenta y rendimiento (2026-12-07)

Cada usuario tiene un único RoleID escalar; no hay tabla puente. GOS-Admin administra su asignación. Backend incluye RoleID en DTO sin revalidación por llamada; frontend resuelve visibilidad con permisos UI configurables. Proyectar rol junto al perfil y reutilizarlo para reducir latencia. Administrador y Desarrollador permanecen separados.
