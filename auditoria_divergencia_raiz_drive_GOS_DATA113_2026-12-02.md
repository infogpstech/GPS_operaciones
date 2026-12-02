# GOS-DATA-113 — Divergencia entre raíz Drive operativa y estructural

**Fecha:** 2026-12-02  
**Rama:** `v1_work`  
**Estado:** auditoría completada; prueba runtime de caracterización preparada; CI pendiente.  
**Alcance:** test-only; no autoriza cambios de configuración ni movimiento de carpetas.

## 1. Evidencia

`handleGetOrCreateOrderFolder` lee `Sistema.RootFolderId` desde Configuracion y lo usa como raíz para carpetas de órdenes, con fallback a CONFIG.ROOT_FOLDER_ID. En cambio, `BackupStorageDestination.save` usa directamente CONFIG.ROOT_FOLDER_ID. Por tanto, un override operativo puede dirigir carpetas de órdenes a una raíz distinta de aquella donde se guardan los respaldos.

F33-DRV-06 establece que la raíz estructural oficial debe ser la fuente única y que RootFolderId operativo/overrides no aprobados deben ignorarse para operaciones estructurales. El comportamiento actual puede fragmentar documentos/evidencias y respaldos entre carpetas diferentes.

## 2. Diseño de prueba

Archivo: `tests/gos/data113-drive-root-override-divergence-runtime.test.js`.

- Preparar Configuracion con RootFolderId=DRIVE_ALT y un Drive mock que resuelva DRIVE_ALT y DRIVE_TEST a carpetas distintas.
- Crear carpeta de orden y comprobar que usa DRIVE_ALT.
- Ejecutar generateBackup por doPost y comprobar que usa DRIVE_TEST.
- Verificar que Backups solo se crea bajo la raíz estructural y no bajo el override.
- Todo con carpetas mock; no se usa Drive real.

## 3. Riesgos y límites

La prueba no mueve archivos ni decide migración de contenido existente. Antes de corregir, debe definirse raíz oficial, tratamiento de RootFolderId antiguo y estrategia de conciliación sin pérdida. No cambiar CONFIG, PropertiesService ni Drive en DATA-113.

## 4. Criterios

1. Override y raíz estructural distintos reproducibles.
2. Destinos divergentes verificados.
3. CI SUCCESS, diff limitado y Code Review aprobado.

**Dictamen:** caracterización segura de no conformidad F33-DRV-06. La corrección funcional requiere aprobación de raíz/ownership y permanece bloqueada por F-33.
