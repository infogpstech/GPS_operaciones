# GOS-DATA-165 — reconciliación de ownership y acciones F-33

**Fecha:** 2026-12-02 · **Rama:** `v1_work` · **Estado:** auditoría estática completada; decisiones propuestas, pendientes de aprobación F-33.

## 1. Alcance
Conciliar la arquitectura de ocho servicios, la matriz de propiedad, SchemaRegistry y los handlers GOS_CORE para resolver huecos de ownership detectados en DATA-164. No modificar handlers, schema, endpoints, URLs, datos ni deployments. No migración real. Gate 0/F-33/H-101/Beta siguen bloqueados.

## 2. Evidencia revisada
- `arquitectura_servicios_GOS.md`, secciones 3, 6, 8, 9 y 12.
- `matriz_propiedad_tablas_servicios_GOS_F33_2026-12-01.md`.
- `schema_registry_preliminar_GOS_F33_2026-12-01.md`.
- `services/gos/gos-core.js`: `handleGetSystemConfig`, `handleGetOTConfig`, `handleUpdateOTConfig`, `initializeSystem`, `handleSendNotification`, `handleGetOrCreateOrderFolder`, `BackupManager.generateBackup`, `handleSaveOTDetails`, `handleSaveVehicleReception`, firmas y `handleGetClientPortalData`.
- `Instrucciones.md`, incluido F-44 portal QR y la política simple de seguridad.

## 3. Huecos y reconciliación propuesta

### H-165-01 — GOS-Config no pertenece a la topología aprobada de ocho servicios
La tabla de acciones de arquitectura asigna getSystemConfig/getOTConfig/updateOTConfig/initializeSystem a “GOS-Config compartido”, pero no existe GOS-Config entre los ocho servicios independientes. La matriz F-33 asigna Configuracion global a GOS-Admin y prohíbe usarla como contador compartido.

**Propuesta:**
- `getSystemConfig` → GOS-Admin para parámetros globales de UI.
- `getOTConfig/updateOTConfig` → GOS-Orders para configuración específica de OI/OT, fuera de la hoja global compartida.
- `initializeSystem` deja de ser una acción pública central: cada deployment inicializa únicamente sus tablas propias, con seeds aprobados e idempotentes.

### H-165-02 — GOS-Notifications contradice ownership de Notificaciones
La arquitectura menciona GOS-Notifications compartido, que tampoco pertenece a los ocho servicios. La matriz de propiedad asigna Notificaciones, Auditoria y Logs centrales a GOS-Admin.

**Propuesta:** `sendNotification` y la persistencia/deduplicación central → GOS-Admin. Los demás servicios envían un comando/evento al propietario; no escriben la hoja. Definir comportamiento ante caída de Admin sin bloquear una operación crítica por logging no esencial.

### H-165-03 — Inicialización actual cruza dominios y siembra datos de demostración
`initializeSystem` crea 17 tablas que pertenecen a Admin, Scheduler, Reception, Dispatch y Orders, además de semillas genéricas de Sectores, Usuarios_Sectores, TiposTrabajo, Estados, Prioridades y Servicios. No es compatible con ocho deployments propietarios y puede confundir datos demo con catálogos oficiales.

**Propuesta:** bootstrap local por servicio, solo tablas propias, esquema versionado, idempotente y sin usuarios/relaciones demo. La creación de cada tabla requiere contrato F-33 aprobado.

### H-165-04 — BackupManager lee tablas de varios propietarios
`BackupManager.generateBackup` lee directamente diez hojas: Ordenes, Clientes, Configuracion, Sectores, Usuarios_Sectores, RecepcionVehiculos, UbicacionesGuardadas, Indisponibilidad, Ordenes_Trabajo e Historial_Viajes_Especiales. Esas tablas pertenecen a Orders, Admin, Reception, Dispatch y Scheduler; Files no puede leerlas directamente bajo propiedad única.

**Propuesta:** cada servicio propietario genera un snapshot/export de sus propias tablas con versión/fecha/estado; GOS-Files coordina manifiesto y almacenamiento. El backup solo es válido si todos los owners confirman; errores parciales no deben reportarse como éxito completo. Diseñar restore/verificación antes de certificar backup.

### H-165-05 — Recepción escribe directamente en datos de Orders
`handleSaveVehicleReception` escribe RecepcionVehiculos (Reception), llama a `handleUpdateOrderStatus` (Orders) y también modifica Ordenes_Trabajo (Orders). La matriz prohíbe que Reception escriba directamente en OT/Ordenes.

**Propuesta:** Reception persiste su recepción y evidencia; envía a Orders un comando explícito para actualizar estado/etapa y los campos de OT que sean propiedad de Orders. `saveOTDetails` se divide por ownership: datos OT en Orders; datos de recepción en Reception; binarios en Files. No usar escrituras cruzadas entre deployments.

### H-165-06 — Firma mezcla metadatos y binario
`Firmas_Tecnicos` está asignada a Reception, pero `handleSaveTechnicianSignature` guarda la firma completa en una celda y lectura/eliminación también operan sobre ese valor. La matriz asigna binarios y metadatos de archivos a Files.

**Propuesta:** GOS-Reception conserva metadatos/relación de firma y estado; GOS-Files guarda el binario y entrega una referencia. Definir retención, MIME/tamaño, vínculo al técnico/OT y borrado coordinado en F-33.

### H-165-07 — GOS-Files depende de configuración global para su carpeta raíz
`handleGetOrCreateOrderFolder` llama a `handleGetSystemConfig` para obtener RootFolderId y luego crea carpetas en Drive. Esto mezcla configuración de Admin y responsabilidad Files.

**Propuesta:** RootFolderId y permisos/ubicación de Drive se configuran en el propio deployment GOS-Files (propiedades de proyecto), no se consultan en cada operación a GOS-Admin. Mantenerlo fuera del frontend y de la documentación pública.

### H-165-08 — Portal QR usa token de recurso, no sesión de usuario
`handleGetClientPortalData` recibe `ot` y `token`, compara el token con el asociado a la orden y devuelve una proyección de campos autorizados. Instrucciones.md F-44 exige QR no predecible, limitado a una orden, protección contra enumeración/manipulación y privacidad por campos.

**Reconciliación:** este token de acceso del portal es un secreto/capacidad por orden exigido por F-44; no es sesión, token de usuario, claim ni autorización general de servicios. Debe conservarse en el dominio Orders y no reutilizarse para login/ServiceRouter. GOS-Orders puede coordinar lecturas de Reception/Files para componer la vista, sin apropiarse de sus tablas.

## 4. Mapa de acciones reconciliado (propuesta)
| Acción actual | Owner futuro | Regla |
|---|---|---|
| getSystemConfig | GOS-Admin | Solo parámetros globales compartidos |
| getOTConfig/updateOTConfig | GOS-Orders | Configuración específica de órdenes |
| initializeSystem | Bootstrap por deployment | Sin endpoint público central ni seeds demo |
| sendNotification | GOS-Admin | Un único escritor central |
| generateBackup | GOS-Files + export de cada owner | Sin lectura directa de tablas ajenas |
| getOrCreateOrderFolder | GOS-Files | Configuración Drive local al deployment |
| saveVehicleReception | GOS-Reception → GOS-Orders/GOS-Files | Reception no escribe OT/Ordenes ni binarios |
| saveOTDetails | GOS-Orders | Solo campos propios de OT |
| save/get/deleteTechnicianSignature | GOS-Reception + GOS-Files | Metadata en Reception, binario en Files |
| getClientPortalData | GOS-Orders como agregador | Token F-44 limitado a una orden; lectura de otras entidades por contrato |
| getVehicleHistory | GOS-Orders como agregador | Reception mantiene la fuente de recepción |
| getTechnicalConsultation | GPSpedia-ReadOnly | Retirar simulación local tras validar CATALOG |

## 5. Decisiones pendientes de aprobación F-33
1. Confirmar Admin como owner de Configuracion global y Notificaciones/Auditoria/Logs; Orders como owner de OTConfig.
2. Definir contratos de bootstrap por servicio y seeds oficiales.
3. Definir formato de export por owner, manifiesto y restore para Backup.
4. Definir comandos Reception→Orders y metadata/binary Reception↔Files.
5. Definir contrato de lectura del portal/historial entre Orders, Reception y Files, preservando F-44.
6. Definir configuración de Drive exclusiva de GOS-Files.
7. Actualizar arquitectura/SchemaRegistry/matriz solo tras aprobación, sin crear un noveno servicio.

## 6. Dictamen
Ocho huecos de ownership/acción identificados y propuesta coherente con la topología de ocho servicios y matriz F-33. No se cambió código ni documentación normativa, no se accedió a Drive/Sheets y no se realizaron despliegues. DATA-165 cierra la auditoría de ownership, pero F-33 sigue abierto y no autoriza implementación.
