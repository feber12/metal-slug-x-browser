# Reporte F0/F1

Fecha: 2026-12-04  
Estado: base técnica y pipeline de assets; no es misión jugable.

## Entregado

- Repositorio base con Vite, TypeScript, Phaser 3, Zod y Vitest.
- Paquetes `core`, `schemas`, `content`.
- Pipeline `assets:audit`, `assets:extract`, `assets:validate`.
- Atlas F1 con personaje candidato idle/run y dunas desérticas.
- Escenas Boot, Preload y AssetPreview.
- Tests de reloj fijo, esquemas e input.
- Reporte de auditoría y extracción.

## Criterios F0/F1

| Criterio | Estado | Evidencia |
|---|---|---|
| Estructura de repositorio | Hecho | `apps/web`, `packages/*`, `tools/assets`, `tests`, `docs` |
| Build estática | Hecho | `npm run build` genera `dist/` |
| Auditoría de assets | Hecho | `docs/asset-audit.json` |
| Extracción de atlas/animaciones | Hecho | `apps/web/public/assets/f1/*` |
| Validación de frames/pivotes/checksums | Hecho si `assets:validate` pasa | `tools/assets/validate.mjs` |
| Personaje + fondo sin color key | Hecho para subconjunto F1 | Preview AssetPreview |
| Identificación exacta de variante | Pendiente | Notas en manifest |
| Licencia/permiso | Pendiente | `NOTICE.md` |

## Limitaciones conocidas

- Los rectángulos de personaje son candidatos visuales, no datos originales validados.
- El fondo de dunas es una tira; falta validar seams, escala y parallax.
- No hay gameplay, colisiones, enemigos, armas ni editor todavía.
- No se han extraído UI/HUD/logos para gameplay; solo auditoría.
- No se afirma fidelidad exacta a Metal Slug X.

## Siguiente fase F2

1. Input por acciones conectado a simulación fija.
2. Movimiento, salto, agachado y disparo básico.
3. Colisión AABB y cámara.
4. Un enemigo simple y daño/respawn.
5. HUD mínimo y tramo desértico jugable.
