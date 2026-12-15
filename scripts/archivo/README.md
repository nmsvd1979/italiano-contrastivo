# Scripts archivados

Scripts que ya no usa ninguna parte del proyecto (auditoría técnica del 2026-12-14). Se guardan por si hay que repetir algo, pero no se
mantienen: pueden depender de rutas o tablas que cambiaron.

- `acopio_muestra.py`: muestras de 30 candidatas por cápsula para medir la precisión del acopio (Fase 2 del plan).
- `audit_batch.py`: registraba en `verdicts.json` una tanda auditada a mano (aprobadas y rechazadas).
- `audit_pack.py`: preparaba el paquete para el auditor IA independiente (`data/work/audit/`).
- `course_order.py`: ordenaba `schemas/data/course.json` según el currículo A1 por unidades, antes de la organización por módulos.
- `readings_dsl.py`: ayudas para escribir lecturas en el formato «hablante|italiano|español».
