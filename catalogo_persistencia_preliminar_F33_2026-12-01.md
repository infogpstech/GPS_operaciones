# Catálogo preliminar de persistencia GOS — F-33 (2026-12-01)

> Inventario estático parcial de `services/gos/gos-core.js`; no es contrato final, no implica esquema validado ni autoriza cambios. Se omiten afirmaciones de cobertura sobre llamadas dinámicas o archivos no accesibles en esta pasada.

| Tabla / recurso | CRUD/uso observado | Riesgos y reconciliación pendiente |
|---|---|---|
| Ordenes | Lectura, create, update status/assignment, archive/delete | FK OI-OT, FSM, actor/contexto, idempotencia, archivo reversible |
| Ordenes_Trabajo | Create/read/update OT; recepción sincroniza estado/campos | Transacción parcial, identidad OI, allowlist de campos, duplicados |
| RecepcionVehiculos | Append reception; update OT fields | Retry/idempotencia, validar vinculación, fotos/metadata |
| Historial_Estados | Append historial al cambiar estado | Dedupe, secuencia, consistencia con estado actual |
| Historial_Viajes_Especiales | Append en asignación | Idempotencia y relación orden/técnico |
| Tecnicos | Lectura/update GPS y selección de técnico | actor autenticado, sector, ciclo GPS, datos obsoletos |
| Usuarios_Sectores | Read/update/append; delete de usuario desactiva relación | FK, múltiples sectores, identidad, reactivación |
| Users (hoja GPSPEDIA externa) | Read/create/update/delete | dependencia externa, IDs por tamaño de datos, migración/rollback |
| Configuracion | Bootstrap, counters y parámetros | esquema/clave única, estado parcial, locks y configuración destino |
| Sectores | Seed y read | seeds demostrativas, clave estable, catálogo maestro |
| Roles / Permisos | Declaradas en initializeSystem | relación y consumo real no conciliados; defaults faltantes |
| Estados | Seed y referencias en FSM | contrato FSM central, no eliminar estados usados |
| Prioridades | Seed/read | seed idempotente y FK |
| TiposTrabajo | Seed/read | semillas y relaciones |
| Servicios | Seed/read | semillas, relación y criterios |
| Turnos | Seed/read | seed, reglas de horario |
| UbicacionesGuardadas | declarado/uso parcial | ciclo CRUD, actor, sector, coordenadas |
| Indisponibilidad | declarado/uso parcial | sector, fechas, validación de solapamiento |
| Firmas_Tecnicos | declarada | procedencia, retención y relación |
| Clientes | creación/lectura | clave, dedupe, normalización, retención |
| Estadisticas | agregación/write | idempotencia de métricas, fecha, sector |
| Log_Rendimiento | write/read métricas | periodo/sector, evento duplicado |
| Notificaciones | append, polling/read | idempotencia, entrega, autorización |
| Reporte_Horas_Extras | read/write mensual | versionado, recálculo y error silencioso |
| Ordenes_Archivo | append y eliminación en origen | atomicidad, restauración, retención |
| Auditoria | logging | identidad y completitud |
| Logs | logging | error handling, retención, redacción |
| Otras tablas dinámicas | posible wrapper / hojas auxiliares | búsqueda en todos los archivos y acciones dinámicas pendiente |

## Discrepancias comprobadas
- `initializeSystem()` declara 17 tablas; extracción literal de `findOrCreateSheet` encontró 24 nombres únicos (conteo anterior), pero las tablas no son necesariamente equivalentes ni exhaustivas.
- La fuente `Users` se abre con ID de configuración separado de la hoja principal de GOS.
- Wrapper `findOrCreateSheet` crea hojas cuando faltan; aún no se confirma reparación de esquema ni reconciliación de headers existentes.
- Wrapper CRUD no hace visible un contrato central de validación, autorización e idempotencia.
- El archive/delete de Ordenes exige estrategia explícita de recuperación.
- Seeds de usuarios-sector y sectores/tipos/estados/prioridades/servicios/turnos son ejemplos estáticos; no se deben aplicar en entornos reales sin política de migración.

## Próxima conciliación
1. Mapear handlers y acciones de API que acceden a cada tabla, incluidos archivos restantes.
2. Completar definiciones canónicas: headers, PK/UK, FK, nullability, ownership, retención.
3. Clasificar operaciones CRUD, efectos secundarios y idempotency keys.
4. Revisar consumidores de índice fijo y compatibilidad.
5. Construir mocks y tests; no writes reales ni deployment hasta autorización y destino verificado.
