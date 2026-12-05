# Metal Slug X Browser — F0/F1 base

Base técnica y pipeline de assets para un proyecto fan 2D en navegador. **Esta entrega no es el juego completo ni una misión jugable.** Cubre F0/F1 del plan: repositorio, esquemas, auditoría, extracción, atlas, animaciones, validación y una escena de boot/preload/preview.

## Requisitos

- Node.js 20+
- npm
- Hojas originales en `../uploads` o ruta indicada por `MSX_SOURCE_DIR`

## Comandos

```bash
npm install
npm run assets:all     # auditoría + extracción + validación
npm test               # tests unitarios
npm run build          # typecheck + build estática
npm run dev            # preview en http://localhost:5173
```

## Estructura

```text
apps/web/              # Vite + Phaser: Boot, Preload, AssetPreview
packages/core/         # reloj fijo, input por acciones
packages/schemas/      # Zod: atlas, animaciones, manifest
packages/content/      # placeholder para contenido F2+
tools/assets/          # auditoría, extracción, validación
tests/                 # Vitest
docs/                  # reportes y notas
```

## Assets F1

Salida generada en `apps/web/public/assets/f1/`:

- `atlas.png`
- `atlas.json`
- `animations.json`
- `manifest.json`

El preview muestra un personaje candidato y dunas del desierto. Sirve para verificar transparencia, pivote y animación; **no** valida todavía fidelidad frame a frame del juego original.

Phaser se carga en runtime desde `apps/web/public/vendor/phaser.min.js` para mantener el bundle F1 pequeño y evitar problemas de memoria al empaquetar. La dependencia `phaser` se conserva para tipos y futuras fases.

## Derechos

Los sprites adjuntos son recursos proporcionados por el usuario con licencia/permiso no verificado. No se afirma licencia de redistribución. Para publicación pública, reemplazar por assets propios/licenciados o conseguir permiso. Ver `docs/asset-audit.json` y `NOTICE.md`.
