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
- Decisión D26 aprobada: todo técnico debe tener una cuenta GOS vinculada obligatoriamente y dicha cuenta debe tener asignado el rol Tecnico.

### 3.3 Usuarios y vínculo técnico
- Usuarios pertenece a GOS-Admin; Credenciales a GOS-Auth.
- La proyección de perfil mantiene compatibilidad frontend temporal con Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID; no expone hash.
- D26 aprobada: relación obligatoria 1:1 entre Tecnicos y Usuarios. Tecnicos.UsuarioID será NOT NULL, UNIQUE y FK a Usuarios.ID (nombre/owner final sujeto a conciliación con SchemaRegistry y contratos GOS-Admin/GOS-Auth).
- Toda cuenta que tenga el rol Tecnico debe corresponder a exactamente un perfil Tecnicos; no puede existir perfil técnico sin cuenta ni cuenta con rol Tecnico sin perfil técnico.
- La asignación del rol debe referenciar RoleID del catálogo Roles de GOS-Admin. El texto visible Tecnico identifica el rol funcional, pero los consumidores deben operar por ID estable.
- TecnicoID continúa siendo la identidad canónica operativa; UsuarioID identifica la cuenta de acceso y el vínculo entre ambos perfiles.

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
- FK del sujeto: TecnicoID → Tecnicos.TecnicoID (D26 aprobada). No utilizar UsuarioID como identidad de las asignaciones temporales.
- Datos de negocio: fecha inicio, fecha fin inclusiva, motivo, estado, fecha/motivo de cierre anticipado y timestamps.
- Resolver sector efectivo en lectura; no usar triggers para restaurar el sector base.
- Rechazar solapamientos para la identidad canónica. Conflictos o ausencia de sector base deben producir error explícito.

## 4. Restricciones que NO se aprueban todavía

- PK/UK/FK finales y tipos/nullability de cada columna, excepto la decisión conceptual D26 ya aprobada: relación 1:1 obligatoria y FK temporal por TecnicoID.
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

## 6. Decisión D26 — resuelta

D26 fue aprobada por el usuario el 2026-12-07: todo técnico debe tener cuenta GOS y rol Tecnico; relación obligatoria 1:1; UsuarioID obligatorio y único en Tecnicos; las asignaciones temporales D25 referencian TecnicoID. Ver el formulario de aprobación para el registro completo. La decisión de negocio está resuelta, pero la materialización de constraints queda pendiente de revisión DATA-169 y SchemaRegistry.

## 7. Próximos pasos

1. Incorporar D26 aprobada en el modelo lógico de identidad, técnicos y asignaciones temporales; verificar ownership y consistencia Admin/Auth.
2. Completar y revisar R2: IDs, cardinalidades, PK/UK/FK, nullability, flujo de alta coordinada e idempotencia.
3. Mantener R3 inventario de fuentes completado; planificar eliminación de hardcodes con contratos aprobados.
4. Completar R4: CRUD de catálogos y separación de paneles administrador/desarrollador.
5. Ejecutar R5 con fixtures sintéticos y CI.
6. Cerrar DATA-169 mediante Code Review; solo entonces DATA-170 SchemaRegistry v1.


## 8. Addendum de decisión aprobada D26 (2026-12-07)

La decisión de negocio queda fijada así:

| Relación | Contrato aprobado |
|---|---|
| Técnico ↔ cuenta GOS | 1:1 obligatoria |
| Tecnicos.UsuarioID | NOT NULL + UNIQUE + FK a Usuarios.ID (candidato conceptual, owner GOS-Admin) |
| Cuenta GOS de técnico | Debe tener el rol Tecnico mediante RoleID del catálogo GOS |
| Cuenta con rol Tecnico ↔ perfil | Debe existir exactamente un perfil Tecnicos asociado |
| Identidad operativa | TecnicoID |
| Asignaciones_Temporales_Sector | FK TecnicoID → Tecnicos.TecnicoID |
| UsuarioID en asignaciones temporales | No utilizar como FK del sujeto |

### Implicaciones de implementación pendientes de validación
- GOS-Admin mantiene el perfil Usuarios, el perfil Tecnicos, Roles y la relación; GOS-Auth mantiene exclusivamente credenciales. La creación de cuenta y perfil requiere un flujo coordinado con idempotencia y recuperación ante fallos parciales, sin transferir propiedad de datos entre servicios.
- El esquema debe definir cómo asegurar la regla inversa: un usuario asignado al rol Tecnico debe tener perfil técnico. UNIQUE/NOT NULL en Tecnicos.UsuarioID asegura solo una dirección; la otra se valida mediante comando coordinado y pruebas de integridad, o una constraint compatible con el almacenamiento aprobado. No asumir triggers/transactions no soportados por Sheets.
- La regla de rol único vs. roles adicionales por usuario no queda decidida por D26. El mínimo aprobado es que la cuenta técnica tenga asignado el rol Tecnico; revisar los consumidores y el modelo Roles/Permisos antes de fijar cardinalidad de asignaciones de roles.
- Los técnicos y usuarios se crean nativamente en GOS. No consultar, exportar ni migrar datos de Users de GPSpedia.
- Las referencias históricas por nombre se migrarán a TecnicoID mediante mapeo verificable; las coincidencias ambiguas deben quedar en cuarentena para resolución, nunca asignarse automáticamente por nombre.

D26 resuelve la decisión de negocio, pero no aprueba el SchemaRegistry ni autoriza cambios sobre datos reales, deployments, Gate 0, F-33 o Beta.
