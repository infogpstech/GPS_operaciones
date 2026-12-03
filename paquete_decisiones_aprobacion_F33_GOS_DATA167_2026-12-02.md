# GOS-DATA-167 — paquete de decisiones y aprobación F-33 / Gate 0

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** paquete preparado para revisión; F-33/Gate 0 no se declara cerrado.

## 1. Estado comprobado

- Rama de trabajo: `v1_work`, HEAD al preparar el paquete: `565168c898474148974b4ace3495e5a999769ed9`.
- Rama protegida `main`: `203f3c36b7ca41bdbab8b9001a2e2905a8ef7a40`; no se ha modificado.
- Divergencia respecto a main: 1193 commits ahead / 2 behind; merge base `be1d051e85f2eb296171e88a5b08a6b9144b5dec`. No hacer merge, force-push ni PR hasta reconciliar la divergencia.
- Última suite estática: DATA-166, GitHub Actions run 46977801876, 260/260 PASS, 0 fallidas, 0 omitidas. Son pruebas locales/estáticas de caracterización; no son Beta ni validación de deployment.
- GitHub Pages run 46977796254: SUCCESS automático. No se desplegó Apps Script.
- No se ejecutaron pruebas Beta; `pruebas_beta.md` mantiene BETA-GOS-001..009 pendientes.
- H-101/GOS-RV-045 y F33-COMP-01 siguen bloqueados: GOS_CORE todavía lee/escribe Users externo.

## 2. Decisiones de arquitectura ya establecidas

1. Ocho servicios GOS independientes, cada uno en su propio proyecto/deployment Apps Script: GOS-Auth, GOS-Admin, GOS-Orders, GOS-Scheduler, GOS-Dispatch, GOS-Reception, GOS-Files y GOS-Reports.
2. Un único ServiceRouter central en frontend mantiene las URLs; UI y motores invocan operaciones lógicas. CATALOG permanece como adaptador externo read-only.
3. GOS_CORE es backend transitorio, no un noveno servicio ni destino final.
4. No se crean sesiones, tokens de identidad, claims, middleware, KDF costosa ni autorización de rol/sector en servidores. La UI organiza roles/visibilidad; se permiten validaciones técnicas de payload e integridad.
5. F-44 conserva un token de capacidad por orden para el portal QR. Es distinto de una sesión/token de usuario y debe ser no predecible, limitado a una orden y no reutilizarse para login.

## 3. Decisiones de ownership propuestas para cerrar F-33

| Área | Propuesta | Evidencia |
|---|---|---|
| Usuarios, Roles, Permisos, Sectores, Usuarios_Sectores | GOS-Admin | Matriz de propiedad y SchemaRegistry |
| Credenciales | GOS-Auth | DATA-36, DATA-158/159 |
| Configuracion global | GOS-Admin | Matriz: configuración global compartida |
| Configuración específica OI/OT | GOS-Orders | No compartir contadores/parámetros específicos |
| Notificaciones, Auditoria, Logs centrales | GOS-Admin | Matriz de propiedad |
| Reservas/Turnos/Indisponibilidad | GOS-Scheduler | Matriz de propiedad |
| Tecnicos, ubicaciones, viajes | GOS-Dispatch | Matriz de propiedad |
| Ordenes, Ordenes_Trabajo, Historial_Estados, Clientes | GOS-Orders | Matriz de propiedad |
| RecepcionVehiculos y metadata de firma | GOS-Reception | Matriz de propiedad |
| Binarios, fotos, PDF, firmas, backup storage | GOS-Files | Matriz de propiedad |
| Estadisticas, Log_Rendimiento, Reporte_Horas_Extras | GOS-Reports | Matriz de propiedad |

**Resolver contradicciones de documentos:** no crear GOS-Config ni GOS-Notifications porque no pertenecen a los ocho servicios. Config global y notificaciones quedan en Admin; OTConfig queda en Orders; bootstrap se divide por deployment.

## 4. Límites entre dominios propuestos

1. Cada deployment inicializa únicamente sus tablas propias; eliminar inicializador central multi-owner y seeds de usuario/sector demo.
2. Reception escribe RecepcionVehiculos y metadatos; solicita a Orders cambios de OT/estado por comandos. No escribe Ordenes ni Ordenes_Trabajo directamente.
3. Orders conserva OI/OT y el historial de estado.
4. Reception mantiene metadatos de firmas; Files almacena los binarios y devuelve referencias.
5. Backup se compone de exportaciones de cada propietario. Files coordina manifiesto/almacenamiento; no lee directamente hojas ajenas ni declara éxito si falta un owner.
6. RootFolderId y configuración Drive son locales al deployment GOS-Files, no consultas repetidas a Configuracion global.
7. Orders compone la vista del portal/historial solicitando proyecciones a Reception/Files, sin apropiarse de sus tablas.
8. GOS-Auth verifica contraseña y puede obtener de GOS-Admin una proyección mínima de perfil una sola vez durante login; Admin sigue siendo propietario del perfil. Este contrato y su latencia deben probarse.
9. getTechnicalConsultation simulado se sustituye por CATALOG read-only cuando el contrato real se valide.

## 5. Corrección F-44 pendiente

Hallazgo H-166-01:
- El servidor genera UUID por defecto en createOrder, pero acepta `payload.token`.
- main.js utiliza `tok_<orderId>` cuando el token falta. Ese fallback es predecible y contradice F-44.
- Propuesta: el token lo genera el servidor, no se acepta un token elegido por el cliente y nunca se crea un fallback derivado del ID. El portal compara el token con la orden concreta y solo devuelve campos autorizados.
- No se aplicó corrección porque Gate 0/F-33 bloquea cambios funcionales. El caso BETA-GOS-006 debe comprobarlo en entorno aislado antes de aprobar.

## 6. Migración de identidad — condiciones no negociables

1. No exportar Users externo hasta autorización expresa y entorno restringido read-only.
2. No escribir ni borrar en GPSpedia; sin dual-write y sin fallback permanente tras corte.
3. Definir Usuarios/Credenciales/Usuarios_Sectores con IDs/FKs, unicidad y cardinalidad en F-33.
4. Duplicados, usuarios inactivos, relaciones ambiguas y roles/sectores desconocidos quedan en excepción; no seleccionar ganador automáticamente.
5. Un valor de 64 hex no demuestra SHA-256. Sin procedencia verificable por cuenta: ResetRequerido.
6. No almacenar credenciales reales, hashes ni datos personales en GitHub, fixtures, logs o auditoría.
7. Pruebas piloto y rollback deben completarse antes de retirar AUTH/USERS externos.

## 7. Alineación requerida del plan Beta

- BETA-GOS-001 debe validar login básico GOS-Auth y credenciales, sin sesión, actor firmado, tokens de identidad ni autorización backend por rol/sector. La descripción antigua de esas verificaciones queda supersedida por Instrucciones.md.
- BETA-GOS-006 valida token QR no predecible y limitado a una orden, protección frente a enumeración/manipulación y privacidad de campos conforme a F-44. No es token de sesión.
- BETA-GOS-009 valida contratos y coordinación de datos entre ocho deployments; no debe introducir autenticación, claims ni middleware.
- BETA-GOS-002..005 y 007..008 permanecen pendientes de Gate 0/F-33, con datos y proyectos de prueba aislados.

## 8. Secuencia posterior a la aprobación

1. Confirmar decisiones de ownership y límites anteriores.
2. Actualizar matriz de propiedad, SchemaRegistry, arquitectura y plan Beta de forma consistente.
3. Cerrar inventario de tablas, IDs/FKs, bootstrap, seeds, backup/restore y operaciones cross-owner.
4. Completar pruebas mock de los ocho contratos y revisar F-44.
5. Cerrar Gate 0 y F-33 con evidencia reproducible.
6. Solo entonces implementar ServiceRouter, deployments y migración gradual bajo respaldo/rollback aprobado.

## 9. Solicitud de decisión

El paquete no aplica cambios productivos. Para avanzar a la siguiente etapa se requiere aprobación explícita de las propuestas de ownership y límites de servicio de las secciones 3 y 4, y autorización separada del plan de migración restringida de la sección 6. La arquitectura de ocho servicios y el router central ya constan como decisiones del proyecto; esta aprobación se refiere a los detalles F-33 aún no cerrados.


## Addendum DATA-168 — readiness del SchemaRegistry
La auditoría auditoria_readiness_schema_F33_GOS_DATA168_2026-12-02.md detalla los gaps de las 28 tablas, cuatro entidades candidatas y hoja auxiliar Usuarios. No se aprobará SchemaRegistry hasta cerrar tipos/nullability/defaults, PK/UK/FK/cardinalidad, event IDs/idempotencia, sensibilidad/retención, bootstrap y backup/restore. DATA-169 deberá resolver cardinalidad/IDs después de aprobación explícita de ownership. No se validaron hojas live ni se exportaron datos.


## 10. Formulario de decisiones y registro de aprobación (2026-12-03)
El formulario detallado se conserva en `formulario_aprobacion_GOS_DATA167.md`. Contiene D01-D11 (ownership), D12-D20 (límites entre servicios), D21-D22 (F-44), D23 (Users, autorización separada) y D24 (alcance general). Las opciones A reflejan las propuestas de este paquete; las opciones B/C son alternativas de deliberación, no decisiones preaprobadas. Se permiten respuestas parciales por ID. El silencio no constituye consentimiento. La aprobación de ownership no autoriza acceso, exportación o migración de Users, despliegues ni escrituras en producción. Registrar cada respuesta y su alcance antes de actualizar contratos.


## 11. Registro de aprobación del usuario (2026-12-03)

El usuario respondió: «a todas selecciono la respuesta que recomiendas». Se interpreta como selección de opción A en cada decisión D01-D24 del formulario `formulario_aprobacion_GOS_DATA167.md`.

- D01-D11: ownership aprobado conforme a la matriz propuesta.
- D12-D20: límites interservicio aprobados conforme a las propuestas del paquete.
- D21-D22: F-44 aprobado: token QR generado por servidor, no predecible, limitado a una orden y a campos autorizados. La corrección H-166-01 y su validación siguen pendientes.
- D23: autorización limitada a inspección externa read-only. No autoriza exportación, copia, escritura, modificación, borrado ni migración. No se ha realizado acceso a datos reales; cualquier inspección requiere un entorno restringido verificable.
- D24: aprobación de las propuestas A de D01-D22 para actualizar documentación y avanzar diseño. No autoriza migración, despliegues, escrituras productivas ni libera Gate 0/F-33/Beta.

**Efecto:** se habilita DATA-169 para trabajar cardinalidades, IDs y constraints con evidencia propia. No se asumen cardinalidades ni constraints por esta aprobación.


## 12. Addendum del usuario — usuarios nativos GOS (2026-12-03)

El usuario aclaró que Users externo no debe formar parte de GOS; la plataforma debe tener sus propios usuarios y de GPSpedia solo utilizar CATALOG. Esta instrucción revoca/supersede el permiso anterior D23=A para inspección read-only. No conectar, inspeccionar, exportar, copiar, importar, sincronizar, modificar ni migrar Users de GPSpedia; tampoco usar AUTH/USERS/WRITE/FEEDBACK.

GOS tendrá subsistema propio: GOS-Admin administra perfiles, CRUD, roles, permisos, sectores y relaciones; GOS-Auth administra credenciales y operaciones básicas de contraseña. Persistencia exclusiva GOS. No se añade un noveno deployment GOS-Users: el dominio queda dividido entre Admin y Auth según ownership aprobado, salvo decisión explícita futura.

CATALOG read-only es la única integración con GPSpedia. H-101/GOS-RV-045 continúa como incumplimiento del código heredado; no se cierra hasta demostrar con búsqueda global y pruebas sintéticas que GOS ya no consume ni escribe Users externo. La fuente de verdad será Usuarios/Credenciales GOS creadas nativamente; no se migran cuentas.
