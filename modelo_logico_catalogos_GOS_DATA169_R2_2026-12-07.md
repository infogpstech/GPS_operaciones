# GOS-DATA-169-R2 — Modelo lógico de catálogos configurables
Fecha: 2026-12-07
Estado: PROPUESTA TÉCNICA PARCIAL — NO ES SCHEMAREGISTRY APROBADO

## 1. Alcance

Definir el contrato conceptual para Sectores/Divisiones, Técnicos, Usuarios, Roles, Permisos UI y asignaciones temporales D25. La fuente de verdad operativa pertenece a GOS-Admin. GOS-Dispatch y GOS-Scheduler consumen referencias estables; no mantienen catálogos duplicados. El panel de desarrollador permanece separado del panel administrador.

La aprobación de ownership D01-D11 permite documentar este reparto, pero no aprueba automáticamente cardinalidades, claves, nullability, defaults ni migraciones. DATA-170 permanece bloqueada hasta cierre revisado de DATA-169.

## 2. Decisiones ya establecidas

- El usuario exige que divisiones/sectores, técnicos y roles no estén hardcodeados; deben poder agregarse y administrarse desde GOS-Admin sin modificar código.
- Administrador y desarrollador son perfiles distintos y no comparten privilegios por alias o inferencia.
- La configuración de roles/permisos organiza la interfaz frontend. No introducir RBAC, middleware ni autorización por rol/sector en los servidores.
- GOS tendrá identidad propia. GOS-Admin administra usuarios/perfiles/roles/permisos/sectores; GOS-Auth administra credenciales. Persistencia exclusivamente GOS.
- GPSpedia/CATALOG read-only es la única integración externa. Está prohibido acceder a Users, AUTH, WRITE o FEEDBACK de GPSpedia.
- D25: cada técnico conserva sector base; puede tener una asignación temporal a otro sector con inicio, fin, motivo e historial; se prohíben solapes; al vencer/cerrar vuelve al sector base. La UI proyecta Sector como sector efectivo y muestra SectorBase y vigencia. Sin fallback silencioso.

## 3. Modelo conceptual propuesto

### 3.1 Sectores
- Entidad canónica: Sectores.
- Campos conceptuales: SectorID estable, Nombre, Estado, metadatos geográficos opcionales y timestamps.
- División y sector se representan por el mismo catálogo operativo mientras no exista evidencia funcional de que sean entidades distintas.
- Las referencias usan SectorID; Nombre solo es etiqueta visible.
- Desactivar evita nuevas asignaciones, pero no elimina historial ni relaciones existentes.
- Coordenadas no son obligatorias. Un sector sin coordenadas no hereda el centro de otro.

### 3.2 Técnicos
- Entidad: Tecnicos.
- Campos conceptuales: TecnicoID estable, Nombre visible, Estado y atributos operativos acreditados.
- SectorBaseID es la referencia al sector base del técnico para D25.
- Órdenes, indisponibilidad, firmas, viajes e historial deben migrar a TecnicoID; el nombre queda como proyección/etiqueta histórica, no clave relacional.
- No asumir que todos los técnicos deben tener cuenta de acceso GOS.

### 3.3 Usuarios y vínculo técnico
- Usuarios pertenece a GOS-Admin; Credenciales a GOS-Auth.
- La proyección de perfil mantiene compatibilidad frontend temporal con Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID; no expone hash.
- La cardinalidad Usuario↔Técnico está pendiente de D26. No crear FK definitiva antes de la respuesta.
- D26 recomienda relación opcional 1:1: TecnicoID como identidad operativa; UsuarioID opcional y único cuando el técnico tenga acceso. No se marca aprobada.

### 3.4 Roles y permisos UI
- Roles: RoleID estable, Nombre editable, Estado.
- Permisos UI: PermissionID estable, RoleID, Módulo, Acción y Estado.
- Usuario proyecta RoleID como referencia; la UI resuelve el nombre y permisos desde GOS-Admin.
- La cardinalidad de la asignación de rol se conserva como propuesta de un rol principal por usuario, coherente con el perfil escalar actual, pero debe verificarse en todos los consumidores antes de constraint.
- No comparar nombres visibles para determinar privilegios internos. Los identificadores internos no cambian al renombrar un rol.
- Administrador y desarrollador deben mapearse a perfiles/roles separados y áreas de UI separadas.

### 3.5 Asignaciones temporales D25
- Tabla conceptual Asignaciones_Temporales_Sector, propiedad GOS-Admin.
- Identidad de asignación: AsignacionTemporalID estable.
- Sector destino: SectorDestinoID.
- La FK del sujeto se deja pendiente D26 (UsuarioID o TecnicoID).
- Datos de negocio: fecha inicio, fecha fin inclusiva, motivo, estado, fecha/motivo de cierre anticipado y timestamps.
- Resolver sector efectivo en lectura; no usar triggers para restaurar el sector base.
- Rechazar solapamientos para la identidad canónica. Conflictos o ausencia de sector base deben producir error explícito.

## 4. Restricciones que NO se aprueban todavía

- PK/UK/FK finales, cardinalidad Usuario↔Técnico y FK D25.
- Unicidad del nombre de sector/rol.
- Nullability/defaults y valores de estado.
- Relación exacta de roles y permisos y si un usuario puede tener roles adicionales.
- Migración de referencias textuales existentes.
- Zona horaria operativa concreta.
- Bootstrap y seeds de catálogo.

No implementar SchemaRegistry, migración ni cambios de datos reales por inferencia.

## 5. Evidencia revisada

- services/gos/gos-core.js: handleGetTechnicians devuelve filas de Tecnicos sin proyectar UsuarioID.
- services/gos/gos-core.js: handleAutoAssignTechnical selecciona/guarda nombre visible.
- main.js: una operación de ubicación envía AppState.user.ID como tecnicoId; el handler compara con Tecnicos.ID. Es una convención de un call site, no evidencia de cardinalidad universal.
- tests/gos/data161-identity-ui-projection-and-legacy-contract.test.js usa usuarios técnicos sintéticos, no demuestra vínculo universal.
- tests/gos/data109-user-sector-duplicate-mapping-runtime.test.js demuestra duplicados y actualización de primera fila en Usuarios_Sectores; es baseline defectuoso, no contrato aprobado.
- initializeSystem incluye seeds demostrativos de sectores y relaciones usuario-sector; su retiro requiere migración/bootstrap coordinado y pruebas, no se modifica en esta tarea.
- handleGetDivisionTechniciansCount tenía capacidad ficticia 4/1. Se corrigió en este commit, con pruebas específicas.

## 6. Decisión pendiente D26

Ver formulario_aprobacion_GOS_DATA167.md, sección D26. Hasta que el usuario responda, no fijar la FK temporal ni declarar DATA-169-R2 cerrada.

## 7. Próximos pasos

1. Revisar CI y el diff de la corrección de capacidad.
2. Resolver D26.
3. Completar inventario R3 en páginas HTML, módulos Legacy y consumidores indirectos; clasificar tests/fixtures separados del código operativo.
4. Diseñar R4: CRUD de catálogos y separación de paneles.
5. Ejecutar R5 con fixtures sintéticos y CI.
6. Cerrar DATA-169 mediante Code Review; solo entonces DATA-170 SchemaRegistry v1.
