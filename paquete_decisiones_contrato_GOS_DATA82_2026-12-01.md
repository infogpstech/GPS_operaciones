# GOS-DATA-82 — Paquete de decisiones de contrato OT/recepción y Gate 0/F-33

**Fecha:** 2026-12-01  
**Estado:** PROPUESTA TÉCNICA PRELIMINAR — NINGUNA DECISIÓN APROBADA  
**Base:** DATA-61 a DATA-80; DATA-33, DATA-43, DATA-44, DATA-47; auditoría FSM/firma OI/OT; matriz F-33; Instrucciones.md vigente.

## 1. Propósito

Reunir las decisiones que bloquean cualquier corrección productiva de OT, OI, recepción, firmas, historial y consultas. Los tests recientes caracterizan comportamientos, pero no autorizan cambios de esquema ni contratos. Este paquete propone opciones y un punto de partida para revisión; no modifica handlers ni datos.

## 2. Decisiones que requieren aprobación

| ID | Tema | Evidencia | Opciones | Recomendación preliminar | Estado |
|---|---|---|---|---|---|
| D82-01 | Cardinalidad OI↔OT | DATA-44/75; múltiples OT por OI devuelven primera coincidencia | 1:0..1 / 1:N | No imponer UNIQUE en OI_ID hasta confirmar si hay retrabajos/OT históricas; si 1:N, consultas deben exigir OT_ID o devolver colección | Pendiente |
| D82-02 | Identidad OT | DATA-73 permite cambiar ID y OI_ID por saveOTDetails | Mutables / inmutables | ID y OI_ID inmutables después de crear; reasignación solo mediante comando explícito auditado | Pendiente |
| D82-03 | Campos de saveOTDetails | DATA-70/71/72/73/74 | Genérico / allowlist por etapa | Allowlist explícita; el consumidor UI localizado necesita Firma_Tecnico, Firma_Cliente_Recepcion y FechaHora_Recepcion. Confirmar otros consumidores antes de retirar campos legacy | Pendiente |
| D82-04 | Estado OT | DATA-74 permite cambiar Estado sin historial ni sincronización OI | Libre / FSM | Estado no debe modificarse por saveOTDetails; usar comando de transición. FSM OI/OT debe aprobarse antes de fijar valores/transiciones | Pendiente |
| D82-05 | Idempotencia createOT | DATA-66/67/68; reintento puede consumir contador o devolver success sin reparar OI | Sin clave / dedupe por OI / clave de operación | Clave de operación por intento lógico; no deduplicar solo por OI_ID mientras cardinalidad no esté aprobada | Pendiente |
| D82-06 | Idempotencia recepción | DATA-65; dos payloads idénticos generan dos recepciones | Dedupe por payload / clave de operación / eventos siempre nuevos | operationId único generado por UI y conservado en reintentos; payload idéntico sin la misma clave puede ser una recepción nueva | Pendiente |
| D82-07 | Enlace recepción→OT | DATA-47; DATA-63/64/72 | OT opcional sin validar / validar OI_ID / exigir OT | Si otId viene informado, validar existencia única y que OT.OI_ID coincida con orderId; no usar VIN como sustituto de ID | Pendiente |
| D82-08 | Firma de recepción | DATA-72 y auditoría de firmas | Guardado best-effort / bloqueante / etapa aparte | La recepción no debería presentarse como completa si falló el guardado requerido de firmas; respuesta parcial explícita o precondición antes del comprobante | Pendiente |
| D82-09 | Fallos parciales | DATA-61 a DATA-69 | Best-effort / rollback / estado parcial durable | Definir resultados por etapa y una estrategia de reconciliación; no simular atomicidad que Sheets no ofrece | Pendiente |
| D82-10 | Consultas con bootstrap | DATA-76 a DATA-80; DATA-33 | Mantener findOrCreate / QUERY puro + bootstrap command | Lecturas no crean hojas ni seeds; bootstrap explícito e idempotente, comandos separados y alias legacy hasta inventario externo | Pendiente |
| D82-11 | Proyección de portal | Matriz F-33 / matriz funcional | Retornar fila completa / DTO público | Proyección mínima: vehículo, estado, servicio y campos de visita autorizados; excluir IMEI/SIM, notas internas, datos operativos y firmas internas | Pendiente |
| D82-12 | Propiedad de tablas | Matriz servicios F-33 | Escritura distribuida / owner por tabla | Un único servicio propietario por tabla; otros servicios usan contratos/API y no escriben directamente | Pendiente |
| D82-13 | Roles de interfaz | Matriz funcional RBAC reconciliada | Visibilidad amplia / reglas por rol y división | Aplicar roles/visibilidad en frontend según Instrucciones.md; no introducir middleware, sesiones firmadas ni autorización RBAC de servidor | Pendiente |
| D82-14 | Migración de usuarios | DATA-43 y plan AUTH/ADMIN | Migración directa / snapshot + staging / rollback | Solo staging aislado, IDs estables, conteos y excepciones; no exportar datos reales ni escribir en GPSpedia sin autorización | Pendiente |
| D82-15 | Triggers y tareas programadas | Auditoría infraestructura Apps Script | Asumir triggers / inventario real | No crear ni cambiar triggers hasta obtener inventario autorizado del proyecto live | Pendiente |

## 3. Contrato preliminar de entidades

| Entidad | Identidad propuesta | Relaciones propuestas | Notas |
|---|---|---|---|
| Ordenes (OI) | ID estable | 0..N OT sujeto a D82-01; historial por ID | OI representa solicitud/planificación |
| Ordenes_Trabajo (OT) | ID estable | OI_ID obligatorio; 0..N recepciones según D82-01/07 | OT representa ejecución |
| RecepcionVehiculos | ID de evento | OrdenID obligatorio; OT_ID opcional o requerido según D82-07 | Varias recepciones/eventos pueden ser válidas |
| Historial_Estados | ID de evento | entidad + ID de entidad | Incluir estado anterior/nuevo, fecha UTC, actor UI, clave idempotente si se aprueba |
| Firmas_Tecnicos | ID estable o clave de técnico confirmada | técnico | Fuente canónica de firma técnica requiere decisión |
| Credenciales | ID estable | UsuarioID | Separada de Usuarios; SHA-256 simple conforme a política vigente, sin almacenar texto claro |
| Usuarios_Sectores | ID estable | UsuarioID + SectorID | Relación explícita; no usar nombre como FK |
| Sectores | ID estable | relaciones de usuarios/técnicos/órdenes | Catálogo controlado |

## 4. Reglas mínimas de datos propuestas

1. No modificar IDs primarios ni FKs mediante actualizaciones genéricas.
2. No aceptar updates con claves desconocidas: devolver error de validación que identifique campos no admitidos.
3. Validar tipo y forma del objeto updates antes de iterar.
4. Validar que OT y OI existan y estén relacionadas cuando la operación requiera ambos.
5. Las lecturas no crean hojas, no inicializan seeds, no generan reportes ni crean carpetas.
6. Los comandos mutadores deben devolver un resultado explícito: success, error o partial; no ocultar errores secundarios que cambien la semántica de la operación.
7. La política de roles y visibilidad corresponde a la interfaz; no añadir middleware de autorización de servidor ni sesiones avanzadas.
8. Mantener la compatibilidad legacy hasta identificar consumidores externos y aprobar migración.

## 5. Orden recomendado para implementación posterior

1. Aprobar cardinalidad, IDs, FKs y propietario de cada tabla.
2. Crear SchemaRegistry de las 28 tablas y validar headers reales en entorno aislado.
3. Acordar allowlist de saveOTDetails, campos inmutables y transición de estado.
4. Acordar claves idempotentes y semántica de recuperación parcial para createOT/recepción.
5. Separar QUERY/COMMAND y retirar efectos de esquema de lecturas.
6. Definir proyecciones de portal y de consultas administrativas.
7. Implementar en ramas aisladas, pruebas de regresión y migración reversible.
8. Gate 0/F-33 y Beta solo después de aprobar todos los bloqueos.

## 6. Límites y dictamen

- Las recomendaciones son propuestas, no autorización para implementarlas.
- Los resultados DATA-61 a DATA-80 provienen de harness; no son prueba de Apps Script/Spreadsheet/Drive productivo.
- No se inspeccionaron ni alteraron datos reales, triggers live ni CATALOG.
- No se modificó producción ni mocks compartidos.
- Gate 0/F-33 permanece BLOQUEADO. Beta no se ejecuta.

**Siguiente actividad:** DATA-83 — preparar SchemaRegistry preliminar de 28 tablas usando el catálogo existente, sin migrar ni escribir en Google Sheets.
