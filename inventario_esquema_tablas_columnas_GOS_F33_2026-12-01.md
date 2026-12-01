# Inventario estático de tablas, columnas y relaciones — F-33 / GOS

**Fecha:** 2026-12-01  
**Rama:** `v1_work`  
**Fuente:** `services/gos/gos-core.js` (3,325 líneas) y consumidores estáticos inspeccionados.  
**Estado:** inventario de código; no es inspección del Spreadsheet real ni esquema aprobado.

## 1. Conciliación correcta del número de tablas

La extracción reproducible obtiene:
- 17 nombres declarados en el arreglo de `initializeSystem()`.
- 24 nombres únicos usados como argumentos literales de `findOrCreateSheet()`.
- 13 nombres aparecen en ambos grupos.
- 4 tablas solo aparecen en el arreglo del inicializador y se procesan mediante el bucle dinámico: `Roles`, `Permisos`, `Auditoria`, `Logs`.
- 11 nombres usados por llamadas literales no están en el arreglo del inicializador.
- **Unión: 28 nombres de tabla/recurso distintos.**

Esto corrige la interpretación aritmética de registros anteriores: 24 es el número de nombres literales en llamadas, no el total combinado de esquema. El inventario estático consolidado es de 28. No afirma que existan 28 pestañas reales; el usuario indicó que el Spreadsheet comienza vacío y no se ha ejecutado el bootstrap.

## 2. Inventario de columnas declaradas

| Tabla | Columnas en código (orden actual) | N.º | ID propio declarado |
|---|---|---:|---|
| Roles | ID, Nombre, Nivel, Estado | 4 | Sí |
| Estados | ID, Nombre, Color, Estado | 4 | Sí |
| Prioridades | ID, Nombre, Color, Estado | 4 | Sí |
| TiposTrabajo | ID, Nombre, Duración (min), Estado | 4 | Sí |
| Servicios | ID, Nombre, Estado | 3 | Sí |
| Turnos | ID, Hora, Estado | 3 | Sí |
| Permisos | ID, Rol, Módulo, Acción, Estado | 5 | Sí |
| Auditoria | Fecha, Usuario, Módulo, Acción, Resultado, Detalles | 6 | No |
| Logs | Fecha, Usuario, Módulo, Nivel, Mensaje, Stack | 6 | No |
| Sectores | ID, Nombre, Estado | 3 | Sí |
| Usuarios_Sectores | Usuario, Sector, Estado | 3 | No |
| RecepcionVehiculos | ID, OrdenID, Tecnico, FechaHora, Sector, ClienteInfo, VehiculoInfo, Fotos, Danos, CalidadCheck | 10 | Sí |
| UbicacionesGuardadas | ID, Nombre, Dirección, Coordenadas, División, Usos, Historial | 7 | Sí |
| Indisponibilidad | ID, Técnico, Fecha Inicio, Fecha Fin, Es Parcial, Hora Retorno, División, Estado | 8 | Sí |
| Ordenes_Trabajo | ID, OI_ID, Estado, Firma_Tecnico, Firma_Cliente_Recepcion, Firma_Cliente_Entrega, FechaHora_Recepcion, FechaHora_Inicio, FechaHora_Pruebas, FechaHora_Fin, FechaHora_Abandono, FechaHora_Entrega, IMEI, SIM, Info_Interna, Datos_Prog, Funcionalidades, Segundo_GPS, Segundo_GPS_Info, Tipo_Apagado_Remoto, Otras_Funcionalidades, Fotos, Danos, CalidadCheck, Observaciones | 25 | Sí |
| Firmas_Tecnicos | Tecnico, Firma | 2 | No |
| Historial_Viajes_Especiales | ID, Fecha, Técnico, Tipo Viaje, Destino, OrdenID | 6 | Sí |
| Configuracion | Categoría, Clave, Valor, Estado | 4 | No (Clave funciona como clave natural, sin restricción declarada) |
| Ordenes | ID, Fecha, Hora, Cliente, Contacto, Teléfono, Dirección, Coordenadas, Link Maps, Marca, Modelo, VIN, Motor, Año, Placa, Servicio, Inventario, Tipo Trabajo, Prioridad, Técnico Asignado, Estado, Observaciones, Sector, Vendedor, Color, Fecha Instalacion, Token, Clasificación Vehículo, Firma Digital, Contacto Nombre, Contacto Teléfono | 31 | Sí |
| Historial_Estados | Fecha, Hora, OrdenID, Estado Anterior, Estado Nuevo, Usuario, Observaciones | 7 | No |
| Tecnicos | ID, Nombre, Lat, Lng, UltimaAct, Sector | 6 | Sí |
| Estadisticas | Marca, Modelo, Técnico, Tipo Trabajo, Cantidad, Promedio, Última Act, Zona, Servicio | 9 | No |
| Ordenes_Archivo | No hay encabezados explícitos; copia filas de Ordenes mediante appendRow | ND | Hereda ID de OI; no ID propio de archivo |
| Notificaciones | Fecha, Destinatario, Tipo, Mensaje, Estado | 5 | No |
| Clientes | Nombre, Empresa, Teléfono, Correo, RTN, Dirección, Observaciones, Fecha Registro | 8 | No |
| Reporte_Horas_Extras | Mes, Técnico, Horas Extras, Fecha Generación | 4 | No |
| Usuarios (local GOS) | No hay declaración de encabezados; handleLockSlot busca Nombre_Usuario y Sector | ND | No |
| Log_Rendimiento | ID, Técnico, Fecha, Hora Programada, Hora Recepción, Hora Fin, Duración Minutos, Tipo Trabajo, Vehículo Rango, Ubicación Tipo, Servicio Tipo, Retraso, Puntualidad | 13 | Campo ID reutiliza orderId; no identifica de forma única cada evento |

**Resultado:** 16 tablas declaran una columna llamada ID, pero no todas cumplen identidad propia: `Log_Rendimiento.ID` recibe el ID de la orden y puede repetirse por reintentos; `Ordenes_Archivo` conserva el ID de la orden como referencia del registro archivado. Las otras 12 tablas no tienen ID explícito o carecen de encabezados verificables. La exigencia F-33 de ID estable por tabla no está satisfecha.

Los tipos de dato, restricciones, obligatoriedad, unicidad, valores permitidos, índices, retención y reglas de borrado no están definidos en un SchemaRegistry. Los encabezados anteriores son únicamente los encontrados en el código.

## 3. Tablas y consumidores críticos

| Tabla | Lectores/escritores observados | Observación |
|---|---|---|
| Ordenes | create/get/update, agenda, asignación, recepción, historial, portal, reportes, bloqueo, expiración, retrasos, archivado | Fuente de OI y agenda; 31 campos mezclan planificación, datos del cliente, token y firma |
| Ordenes_Trabajo | createOT, save/get OT, recepción, métricas, portal | Relación OI_ID no declarada como FK ni única; datos internos y firmas |
| RecepcionVehiculos | save reception, vehicle history, portal | Fotos/daños/calidad se serializan en celdas; falta ID de OT en encabezados |
| Historial_Estados | update status, expiry, delay, reassign, overtime | Sin ID de evento ni idempotency key; acceso por índices físicos en reportes |
| Tecnicos | list, update location, assign, reassign, special travel, unavailability | Algunos consumidores usan nombre/índice en lugar de ID |
| Clientes | get/create client | Sin ID; Ordenes referencia nombre libre |
| Usuarios_Sectores | get/update user sector, delete user relation | Usuario/Sector por texto; sin FK/ID |
| Usuarios (local) | handleLockSlot | No tiene encabezados declarados; el handler espera Nombre_Usuario/Sector. CRUD de cuentas usa hoja Users externa de GPSpedia |
| Firmas_Tecnicos | save/get/delete signature | Técnico por nombre, sin ID; getSavedSignatures enumera nombres |
| Configuracion | get/set system config, counters, OT numbering, rotation | Clave natural no validada como única; mezcla parámetros y contadores |
| Notificaciones | send notification, delays | Sin ID/deduplicación/estado de entrega robusto |
| Estadisticas | update statistics | Sin ID; clave compuesta por marca/modelo/técnico/tipo no declarada ni protegida |
| Log_Rendimiento | log performance, technician metrics | ID = OI ID; append duplicable; no event ID |
| Reporte_Horas_Extras | get overtime report | Sin ID/versionado; registro mensual y técnico por texto |
| Ordenes_Archivo | archive old orders | Hoja creada sin encabezados; copia y elimina por pasos separados |
| Auditoria / Logs | logToSheet, BackupManager | Sin ID propio; actor actualmente fijo en SISTEMA |

## 4. Relaciones candidatas y estado real

Las siguientes relaciones se deducen de los campos/consumidores; **no son claves foráneas declaradas ni validadas**.

| Origen | Campo | Destino propuesto | Cardinalidad esperada | Estado actual |
|---|---|---|---|---|
| Ordenes_Trabajo | OI_ID | Ordenes.ID | OI 1 : OT 0..1 (validar excepciones) | Se compara por índice físico; sin constraint único |
| RecepcionVehiculos | OrdenID | Ordenes.ID | OI 1 : recepción 0..N | Sin FK; permite append repetido |
| Historial_Estados | OrdenID | Ordenes.ID | OI 1 : evento 0..N | Sin FK ni ID de evento |
| Historial_Viajes_Especiales | OrdenID | Ordenes.ID | OI 1 : viaje 0..N | Sin FK visible |
| Log_Rendimiento | ID (actualmente OI ID) | Ordenes.ID | OI 1 : medición 0..N | Campo no es ID de evento; duplicable |
| Ordenes | Técnico Asignado | Tecnicos.Nombre | Técnico 1 : OI 0..N | Relación por nombre |
| Ordenes | Sector | Sectores.Nombre | Sector 1 : OI 0..N | Relación por nombre |
| Ordenes | Cliente | Clientes.Nombre | Cliente 1 : OI 0..N | Texto libre; cliente sin ID |
| Usuarios_Sectores | Usuario | Usuarios.ID/identidad GOS | Usuario 1 : sector 0..N | Hoy texto; fuente real de usuarios externa |
| Usuarios_Sectores | Sector | Sectores.ID | Sector 1 : usuario 0..N | Hoy nombre, sin FK |
| Indisponibilidad | Técnico | Tecnicos.ID | Técnico 1 : ausencia 0..N | Hoy nombre |
| Indisponibilidad | División | Sectores.ID | Sector 1 : ausencia 0..N | Hoy nombre |
| Firmas_Tecnicos | Tecnico | Tecnicos.ID | Técnico 1 : firma 0..1 | Hoy nombre |
| UbicacionesGuardadas | División | Sectores.ID | Sector 1 : ubicación 0..N | Hoy nombre |
| Permisos | Rol | Roles.ID | Rol 1 : permiso 0..N | Hoy nombre |
| Ordenes | Estado / Prioridad / Tipo Trabajo / Servicio | catálogos respectivos | Catálogo 1 : OI 0..N | Valores de texto; sin FK |

No definir política de borrado/cascada todavía. El comportamiento seguro inicial debe ser restrictivo, con archivado/reconciliación explícitos y sin eliminación en cascada implícita.

## 5. Contradicciones y defectos de inicialización

1. `findOrCreateSheet` (líneas 123–141) solo crea encabezados/formato/filtro si la hoja no existe; no repara una pestaña existente vacía o incompleta.
2. `getHeaderMap` (272–280) solo aplica `trim()`; no detecta celdas vacías, duplicados exactos, colisiones tras normalización ni encabezados no string. Un duplicado sobrescribe silenciosamente el índice anterior.
3. `initializeSystem` (146–267) declara 17 tablas, pero hay 11 tablas adicionales usadas por handlers. Cuatro definiciones del inicializador solo pasan por el bucle dinámico.
4. `getNextId` (286–315) incrementa el contador en Configuracion sin buscar colisión en la tabla destino.
5. `handleGetSystemConfig` inicializa el resto del sistema solo cuando Configuracion está vacía; una Configuracion poblada puede dejar otras tablas faltantes.
6. Las seeds de Usuarios_Sectores crean identidades/sectores de ejemplo. No son usuarios reales y no deben entrar en un bootstrap operativo.
7. `handleLockSlot` crea/lee `Usuarios` local sin headers y espera campos que no fueron declarados; los usuarios reales se consultan en la hoja externa `Users` mediante GPSpedia.
8. `Ordenes_Archivo` se crea sin encabezados y recibe filas completas; no se comprueba duplicado ni integridad antes de eliminar el origen.
9. La lista de BackupManager cubre 10 tablas de las 28 identificadas; omite 18. Errores por tabla se capturan y el proceso puede reportar éxito aunque falten datos.
10. `RecepcionVehiculos` almacena campos Fotos/Danos/ClienteInfo/VehiculoInfo como JSON en la hoja; se debe definir metadato/referencia y guardar binarios en Drive oficial GOS, no asumir que Base64 en celdas es aceptable.
11. No se detectó SchemaRegistry, MigrationRegistry ni versión de esquema en código.

## 6. Requisitos de diseño que siguen abiertos

- Confirmar el contrato definitivo de identidad GOS y migración de Usuarios; eliminar dependencia externa sin bloquear cuentas.
- Definir IDs por tabla: nombre, formato, generación, unicidad, no reutilización, colisión y clave natural cuando aplique.
- Definir claves únicas y relaciones con cardinalidad, nullability, integridad y política de archivo/borrado.
- Definir qué catálogos son maestros y qué seeds son aprobadas; retirar seeds de usuarios de demostración.
- Definir proyecciones por rol/sector y propiedad de escritura por dominio.
- Definir el modelo de eventos para historial, notificaciones, métricas y reportes con ID propio e idempotencia.
- Separar archivos binarios de metadatos de recepción y firmas.
- Mapear cada columna a tipo, validación, requerido, sensibilidad, retención, consumidor y propietario.
- Confirmar destino efectivo de Spreadsheet/Drive con configuración explícita antes de pruebas runtime.
- Diseñar bootstrap coordinado, versión, recuperación y restauración.

## 7. Pruebas necesarias antes de liberar F-33

- Validación de las 28 definiciones antes de ejecutar escrituras.
- Spreadsheet vacío: crear tablas y encabezados exactos; repetir dos veces sin duplicados.
- Tablas existentes vacías, parciales, con encabezados vacíos/duplicados/colisionados y columnas adicionales: reparar o detener de forma segura, nunca borrar datos.
- IDs: duplicados, colisiones, reordenamiento de filas, reintentos y dos ejecuciones concurrentes.
- Relaciones: FK válidas, huérfanas, nulables, cardinalidad, referencias cruzadas de sector y usuario.
- Consumidores posicionales: verificar que migrar a nombres no rompa órdenes, usuarios, reportes, firmas, agenda y OT.
- Seeds: solo catálogos aprobados; nunca crear usuarios/técnicos/relaciones ficticias.
- Backup: cobertura 100% del esquema y archivos, fallos parciales detectados, integridad/checksum y restauración aislada.
- Lock/recuperación: timeout, excepción, reentrada, fallo intermedio, reintento idempotente.
- Contrato de Drive: carpeta oficial GOS, permisos y jerarquía; no CATALOG.

## 8. Dictamen

**F-33 NO LISTA PARA IMPLEMENTACIÓN.** La lista de 28 recursos/hojas es un inventario estático de código, no un contrato final. Faltan tipos, reglas, claves, IDs propios, relaciones, ownership, seeds, esquema de usuarios, inicializador completo, backup/restore, harness y pruebas. No se ejecutó Apps Script ni se inspeccionó el Spreadsheet real. No se realizaron cambios funcionales ni escrituras reales.
