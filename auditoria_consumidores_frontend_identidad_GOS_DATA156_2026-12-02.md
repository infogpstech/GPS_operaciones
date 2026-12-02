# GOS-DATA-156 — inventario de consumidores frontend/API de identidad

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría estática completada; sin migración ni cambios funcionales.

## 1. Alcance
Se revisan `main.js`, `Utilidades/api-config.js`, `reconciliacion_usuarios_seguridad_simple_GOS_DATA36_2026-12-01.md` y `plan_migracion_usuarios_GOS_AUTH_ADMIN_2026-12-01.md` para mapear dependencias visibles antes de migrar Users externo. No se modifican URLs/configuración ni se contactan deployments reales.

## 2. Mapa de consumidores frontend

| Flujo | Ruta actual | Datos/contrato consumido |
|---|---|---|
| Login | `AUTH/login` | `result.status`, `result.user`; se conserva el perfil en AppState/localStorage |
| Perfil y bienvenida | `GOS_CORE/getUserSector` | Envía username; añade Sector al perfil y hoy aplica fallback de sector si falla |
| Administración/listado | `GOS_CORE/getUsersList` | `data[]`: id, nombre_usuario, nombre_completo, privilegios, sector, telefono, correo_electronico |
| Alta de usuario | `GOS_CORE/createUser` | username, password, nombre_completo, privilegios, sector, telefono, correo_electronico |
| Edición | `GOS_CORE/updateUser` | Los mismos campos y el id legacy |
| Eliminación | `GOS_CORE/deleteUser` | username; el payload también envía requestorUsername |
| Cambio de contraseña propia | `GOS_CORE/changePassword` | username, currentPassword, newPassword |
| Confirmación para firma guardada | `GOS_CORE/verifyPassword` | username/password antes de aplicar la firma guardada |
| Roles/visibilidad | lógica RBAC local en `main.js` | Privilegios, Sector y propiedades de perfil controlan qué módulos/acciones se presentan |
| Identidad operativa | varias funciones de `main.js` | Nombre_Usuario, Nombre_Completo, Privilegios, Sector e ID se usan en UI, asignación, recepción y métricas |

## 3. Hallazgos

### H-156-01 — Rutas legacy repartidas
Login permanece en AUTH; el CRUD y la verificación de contraseña están en GOS_CORE. `api-config.js` conserva endpoints AUTH, CATALOG, WRITE, USERS, FEEDBACK y GOS_CORE. No existe evidencia en el código inspeccionado de que el frontend use los ocho deployments independientes mediante ServiceRouter.

### H-156-02 — Contrato de perfil que debe preservarse temporalmente
La UI depende de `Nombre_Usuario`, `Nombre_Completo`, `Privilegios`, `Sector` e `ID`. La lista administrativa consume además `id`, `nombre_usuario`, `nombre_completo`, `privilegios`, `sector`, `telefono` y `correo_electronico`. Una migración que cambie nombres sin adaptador rompería varios módulos aunque la persistencia nueva sea correcta.

### H-156-03 — Verificación de contraseña tiene dos consumidores
El cambio propio se enruta a GOS_CORE/changePassword; la aplicación de firma guardada usa GOS_CORE/verifyPassword. Al separar GOS-Auth, ambos flujos deben migrar sin devolver hashes ni crear sesiones. El formulario exige currentPassword, pero el handler heredado permite omitirlo; debe tratarse como defecto de contrato antes del corte.

### H-156-04 — Fallback de sector puede ocultar datos incompletos
Después del login, main.js consulta getUserSector por username y asigna San Pedro Sula si la consulta falla o no devuelve éxito. Esto contradice el criterio de no inventar sector cuando falta una relación. La transición deberá mostrar/gestionar el dato incompleto sin reasignar silenciosamente a un sector predeterminado.

### H-156-05 — Roles son estado de interfaz, no autorización de servidor
La lógica RBAC local utiliza Privilegios y Sector para mostrar opciones y filtrar datos. La política vigente asigna esta organización al frontend y no autoriza agregar sesiones, tokens, claims ni validaciones de rol/sector por petición en backend. El payload requestorUsername no debe tratarse como identidad autenticada.

## 4. Decisiones y restricciones para migración

1. GOS-Auth administra login, verificación y cambio de contraseña con hash sencillo conforme a Instrucciones.md; no emite sesión/token.
2. GOS-Admin administra perfiles, roles, permisos, sectores y Usuarios_Sectores; no almacena ni verifica contraseñas.
3. Mantener adaptador de perfil para los campos consumidos por main.js mientras se migra el frontend.
4. Enrutar CRUD a GOS-Admin y login/verificación/cambio de contraseña a GOS-Auth; no depender de AUTH/USERS/WRITE/FEEDBACK de GPSpedia.
5. CATALOG permanece exclusivamente read-only y fuera de esta migración.
6. No realizar dual-write ni fallback de usuarios a GPSpedia después del corte.
7. No exportar ni modificar datos reales sin autorización, staging aislado, contrato F-33, pruebas de rollback y aprobación.

## 5. Pruebas previas al corte
- Contrato de login y forma de `result.user` con los campos que consume la UI.
- Renderizado y visibilidad para cada rol/sector con datos sintéticos.
- CRUD de perfiles separado de credenciales.
- Cambio propio exige currentPassword; verifyPassword para firma guardada.
- Usuario sin sector, inactivo, duplicado o con relación huérfana no recibe sector por defecto.
- Ninguna respuesta incluye PasswordHash.
- Confirmar que no quedan llamadas frontend a AUTH/USERS/WRITE/FEEDBACK; CATALOG sigue read-only.
- Rollback frontend/rutas sin pérdida de la fuente legacy.

## 6. Dictamen
El inventario estático identifica las dependencias frontend necesarias para planificar la migración, pero no demuestra compatibilidad runtime ni despliegues. GOS-RV-045/H-101 sigue BLOQUEADO por F-33, autorización y pruebas de migración. No se modifica main.js, api-config.js, auth ni servicios. Gate 0/F-33/Beta permanecen bloqueados.

## 7. Siguiente paso
Revisar el contrato de perfil/credenciales y las discrepancias del plan de migración con la normativa vigente; preparar pruebas sintéticas de migración y rollback, sin exportación ni escritura en datos reales.
