# GOS-DATA-47 — contrato de enlaces de recepción

Modelado test-only de relaciones por identificador:

- OI debe resolverse de forma única por ID.
- OT es opcional en este contrato; si se proporciona, debe resolverse de forma única.
- Si OT se proporciona, su OI_ID debe concordar con OI de la recepción.
- IDs duplicados se clasifican como ambiguos; enlaces ausentes y contradictorios se distinguen.
- VIN no se usa como sustituto de un identificador único.

El test no invoca handlers ni Google Apps Script, no modifica producción ni datos reales. CI no confirmada.
