# Plantilla de investigación técnica por implementación

Esta plantilla se utiliza para cada tarea que incorpore, sustituya o modifique una función, herramienta, librería, servicio, integración o componente relevante de GOS. No sustituye la auditoría del código existente ni autoriza por sí sola una implementación.

## 1. Identificación y alcance
- ID y nombre de la tarea:
- Problema o necesidad que se busca resolver:
- Usuarios y flujo operativo afectados:
- Alcance incluido:
- Exclusiones y restricciones:
- Dependencias y prerrequisitos:

## 2. Estado actual de GOS
- Funciones, módulos y servicios existentes relacionados:
- Archivos, funciones, datos y consumidores involucrados:
- Qué se puede reutilizar:
- Deficiencias verificadas y evidencia:
- Riesgos de duplicar fuentes de verdad o romper flujos:

## 3. Comportamiento esperado
- Qué debe hacer la función:
- Cómo se inicia y completa el flujo:
- Qué información recibe, produce y conserva:
- Estados, reglas, permisos y excepciones:
- Comportamiento en errores, cancelaciones y reintentos:
- Experiencia esperada en móvil, escritorio y conectividad limitada:

## 4. Investigación de la herramienta o tecnología
- Herramienta, librería, API, servicio o enfoque evaluado:
- Función concreta que cubriría y por qué se considera:
- Documentación oficial y fuentes consultadas (URL, fecha y versión):
- Licencia y condiciones de uso:
- Compatibilidad con la arquitectura y entorno de GOS:
- Mantenimiento, actividad, comunidad y riesgos de abandono:
- Costos, cuotas, límites, restricciones y dependencia de terceros:
- Privacidad, tratamiento de datos, permisos y seguridad:
- Rendimiento, consumo de recursos y comportamiento móvil/offline:
- Alternativas evaluadas y motivo de descarte:
- Resultado: adoptar, adaptar, usar como referencia, desarrollar internamente o descartar.

## 5. Requisitos funcionales y técnicos
- Requisitos funcionales comprobables:
- Contratos de entrada/salida y modelo de datos:
- Requisitos de arquitectura, modularidad e integración:
- Validación, integridad, concurrencia e idempotencia:
- Autorización, privacidad y auditoría:
- Rendimiento, accesibilidad, responsive y compatibilidad:
- Operación sin conexión, recuperación y sincronización, si aplica:
- Observabilidad, errores y diagnóstico:
- Configuración, migración y compatibilidad hacia atrás:

## 6. Referencias de plataformas
Para cada plataforma comparable:
- Producto y función examinada:
- Cómo resuelve el problema (según fuente verificable):
- Ventajas y limitaciones observadas:
- Qué patrón puede adaptarse a GOS:
- Qué no conviene copiar y por qué:
- Fuente, fecha y versión/plan cuando corresponda.

No atribuir funciones sin evidencia. Diferenciar documentación del proveedor, pruebas propias, opiniones de usuarios y casos individuales. No presentar casos aislados como estadísticas.

## 7. Retos técnicos y mitigaciones
- Retos de frontend, backend, datos, red, dispositivos y operación:
- Casos límite y escenarios de fallo:
- Riesgos de seguridad, privacidad, regresión y dependencia:
- Mitigaciones y alternativas:
- Decisiones pendientes y evidencia necesaria:

## 8. Diseño propuesto para GOS
- Flujo funcional y arquitectura propuesta:
- Componentes existentes que se reutilizan:
- Componentes nuevos o modificados:
- Contratos e interfaces:
- Cambios de datos/esquema y dependencias:
- Estrategia gradual, compatibilidad y reversión:
- Justificación de cada decisión a partir de la investigación:

## 9. Plan de pruebas y aceptación
- Pruebas unitarias, integración y extremo a extremo:
- Pruebas móviles, escritorio y navegadores:
- Pruebas de conectividad, concurrencia, volumen y fallos, si aplican:
- Seguridad, permisos, privacidad e integridad:
- Regresión de los flujos relacionados:
- Criterios de aceptación medibles:
- Evidencia reproducible que se conservará:

## 10. Dictamen previo a implementación
- Decisión técnica y justificación:
- Requisitos aprobados:
- Riesgos aceptados y mitigaciones:
- Dependencias que bloquean:
- Criterio de salida de investigación:
- Estado: INVESTIGACIÓN PENDIENTE / LISTA PARA IMPLEMENTAR / BLOQUEADA / DESCARTADA.

## 11. Resultado posterior
- Diferencias entre diseño e implementación:
- Pruebas ejecutadas y resultados:
- Limitaciones no resueltas:
- Code Review y correcciones:
- Documentación y checkpoint actualizados:
