# Inventario de índices físicos, semillas y compatibilidad — GOS F-33

**Fecha:** 2026-12-01  
**Fuente:** inspección estática de services/gos/gos-core.js y helpers.  
**Estado:** hallazgos de código; no se consultó Spreadsheet real ni se ejecutó bootstrap.

## 1. Índices físicos localizados

| Ubicación / función | Índice o columna física | Significado asumido | Consecuencia |
|---|---|---|---|
| Users externo — getUserRole/getUsersList | B (índice 1) | Nombre de usuario | Reordenar columnas cambia identidad |
| Users externo — getUserRole/getUsersList | D (índice 3) | Privilegios/rol | Puede alterar autorización |
| Users externo — getUsersList | A, E, F, G | ID, teléfono, correo, nombre completo | Contrato externo no declarado en GOS |
| Users externo — createUser | A:H | ID, username, hash, privilegios, teléfono, correo, nombre, campo vacío | ID = cantidad de filas; 8 campos fijos |
| Users externo — updateUser | B:G | username, password, privilegios, teléfono, correo, nombre | Escritura por números de columna |
| Users externo — verify/changePassword | B/C | username/hash | Contraseña externa; currentPassword opcional |
| Users externo — deleteUser | B | username | Borrado por columna fija |
| Usuarios_Sectores — deleteUser | A/C | Usuario/Estado | Marca Inactivo en columna 3, no por headerMap |
| Historial_Estados — getOvertimeReport | A/B/C/E | Fecha/Hora/OrdenID/Estado Nuevo | Reporte depende de orden físico |
| Historial_Estados — checkAndUpdateJobDelays | A/B/C/E | Fecha/Hora/OrdenID/Estado Nuevo | Mantenimiento usa índices físicos |
| Ordenes_Trabajo — createOT | A/B | ID/OI_ID | Dedupe de OT depende de OI_ID en columna 2 |
| Tecnicos — handleLunchAndRescheduling | B/F | Nombre/Sector | Reasignación depende del orden físico |
| Tecnicos — handleReassignNextJob | B/F | Nombre/Sector | Elegibilidad depende del orden físico |
| Configuracion — getOTConfig/updateOTConfig | B/C | Clave/Valor | Parámetros OT por posición |
| Configuracion — createOT | B/C | Clave/Valor | Contador OT por posición |
| Configuracion — getNextId | HeaderMap para Clave/Valor | Contador por prefijo | Mezcla acceso por nombre y posición |
| Firmas_Tecnicos — save/get/delete/getSavedSignatures | A/B | Tecnico/Firma | Firma identificada por nombre, sin ID |
| Reporte_Horas_Extras — getOvertimeReport | A | Mes | Dedupe por mes solamente |
| Usuarios local — lockSlot | Nombre_Usuario/Sector esperado vía headerMap | Usuario/sector | Hoja creada sin headers; índices inválidos y fallback San Pedro Sula |

## 2. Contrato externo Users

El backend abre una hoja Users en el Spreadsheet externo y utiliza este contrato implícito:

| Columna | Índice base cero | Significado observado |
|---|---:|---|
| A | 0 | ID |
| B | 1 | Nombre de usuario |
| C | 2 | Contraseña hash (con fallback texto plano en verificación) |
| D | 3 | Privilegios/rol |
| E | 4 | Teléfono |
| F | 5 | Correo |
| G | 6 | Nombre completo |
| H | 7 | Campo vacío/reservado |

El ID nuevo se calcula con data.length, no con secuencia única ni búsqueda de colisión. Este contrato no es parte de GOS y contradice la independencia exigida. No crear una hoja local Users vacía ni redirigir el código sin migración reversible, reconciliación de cuentas y pruebas.

## 3. Usuarios local GOS

handleLockSlot llama findOrCreateSheet("Usuarios") sin encabezados y luego busca Nombre_Usuario y Sector. initializeSystem no declara esa hoja. La gestión de cuentas se realiza en Users externo, por lo que el código local no tiene un esquema fuente coherente. El fallback a San Pedro Sula puede ocultar el fallo y asignar una división incorrecta.

## 4. Semillas y valores predeterminados

| Tabla | Cantidad | Datos predeterminados | Dictamen |
|---|---:|---|---|
| Sectores | 5 | San Pedro Sula, Tegucigalpa, La Ceiba, Choluteca, Occidente | Confirmar catálogo oficial |
| Usuarios_Sectores | 3 | tecnico, tecnico_exterior, supervisor asociados a sectores | **Datos de demostración; no deben sembrarse como cuentas reales** |
| TiposTrabajo | 6 | Instalación, Revisión por falla, Mantenimiento, Desinstalación, Reinstalación, Otros | Confirmar catálogo/tiempos |
| Estados | 11 | Pendiente, Asignada, En camino, Llegó, Vehículo recibido, Iniciando, Instalando, Haciendo pruebas, Instalación completada, Finalizada, Cancelada | Reconciliar con FSM |
| Prioridades | 3 | Normal, Alta, Máxima | Confirmar niveles |
| Servicios | 2 | Básico, Full | Confirmar catálogo |
| Turnos | 4 | 08:00, 10:00, 13:00, 15:00 | Confirmar agenda |

Otras inicializaciones:
- handleGetSystemConfig inserta parámetros de Sistema y Agenda si Configuracion solo tiene encabezado: placeholder de Maps, RootFolderId, RadioLlegada, TiempoConfirmacion, LastTechnicianIndex y colores; luego llama initializeSystem.
- getNextId inserta/actualiza Counter_<prefix> en Configuracion.
- handleGetOTConfig presenta defaults en memoria para numeración; no inserta necesariamente todos los parámetros.
- handleAutoAssignTechnical inserta LastTechnicianIndex cuando falta.
- No se localizaron seeds de Roles, Permisos, Clientes, Usuarios, Tecnicos, Firmas_Tecnicos ni Notificaciones.

**Problema:** los seeds se disparan por estado de Configuracion y no por versión de esquema; una Configuracion con datos puede impedir inicializar otras hojas faltantes. La repetición se basa en getLastRow() <= 1, no en claves/IDs por registro.

## 5. Pruebas de compatibilidad requeridas

1. Reordenar cada tabla con índices físicos y comprobar que el harness detecta el contrato roto antes de escritura.
2. Migrar consumidores a encabezados/SchemaRegistry y repetir la prueba con columnas reordenadas.
3. Probar Users externo con 8 columnas, columnas faltantes, extra, username duplicado, ID duplicado y hash inválido; no ejecutar contra GPSpedia real.
4. Probar Usuarios local inexistente, vacío y con encabezados parciales; no permitir fallback de sector silencioso.
5. Probar createOT con OT duplicada, contador adelantado, ID manual repetido y OI_ID en posición cambiada.
6. Probar Historial_Estados con columnas reordenadas y eventos duplicados; reportes deben usar nombres canónicos.
7. Probar Tecnicos con Nombre/Sector reordenados; no reasignar a técnico fuera de sector.
8. Probar Configuracion con Clave/Valor reordenados, duplicados o ausentes; abortar con error de esquema.
9. Probar seeds con hoja vacía, parcial, ya poblada y reintento; no insertar usuarios/relaciones ficticias.
10. Probar getSystemConfig cuando Configuracion ya tiene parámetros pero otras hojas faltan; bootstrap debe completar o fallar explícitamente.
11. Validar que todas las seeds aprobadas tengan IDs estables y clave única.
12. Validar que triggers de mantenimiento no se sustituyan por getters mutadores.

## 6. Dictamen

La compatibilidad de persistencia depende de posiciones físicas en Users externo, Historial_Estados, Ordenes_Trabajo, Tecnicos, Configuracion, Firmas_Tecnicos, Reporte_Horas_Extras y Usuarios_Sectores. Los seeds incluyen relaciones de demostración y no están versionados. **No reordenar columnas ni iniciar migración de usuarios hasta tener SchemaRegistry, harness y pruebas de compatibilidad.** Gate 0/F-33 sigue bloqueado.
