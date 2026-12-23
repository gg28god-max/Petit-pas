# Rive Motion Assets (`public/rive/`)

Petit Pas self-hosts Rive's WebAssembly binary (`rive.wasm`) so **zero third-party requests** ever leave the app (strict `connect-src 'self'` CSP & PRD `R-62`).

- `rive.wasm` is copied automatically from `node_modules/@rive-app/canvas/rive.wasm` via `npm run postinstall` (`scripts/copy-rive-wasm.mjs`).
- Place all exported `.riv` files here (e.g., `folio.riv`, `milestone-badge.riv`, `confetti-burst.riv`).

## Using `<RiveGraphic>` for any new motion graphic

```tsx
import { RiveGraphic } from '@/components/motion/rive-graphic';

<RiveGraphic
  src="/rive/milestone-badge.riv"
  stateMachine="State Machine 1"
  inputs={{ active: true }}
  trigger={{ name: 'celebrate', count: triggerCount }}
  fallback={<img src="/folio/victory-jump.webp" alt="" />}
  className="size-24"
/>
```

`<RiveGraphic>` automatically:
- Loads `rive.wasm` from `/rive/rive.wasm`
- Respects `prefers-reduced-motion` and Petit Pas's in-app *Reduce motion* switch
- Falls back cleanly to `fallback` while loading or if reduced motion is enabled

## Upgrading Folio to `folio.riv` (1-line switch)

1. Rig Folio in [rive.app](https://rive.app) (you can import your transparent 3D layers as PNG meshes with bones!).
2. Create a State Machine named **`State Machine 1`** with these inputs:
   - **`pose`** *(Number)*:
     - `0` = Proud Smile
     - `1` = Cheerful Wave
     - `2` = Blissful
     - `3` = Thrilled
     - `4` = Victory Jump
     - `5` = Eager & Ready
   - **`isHovered`** *(Boolean)*: hover reaction state
   - **`react`** *(Trigger)*: click/tap playful burst
3. Export as `public/rive/folio.riv`.
4. Set `FOLIO_RIVE_SRC = '/rive/folio.riv'` in `src/lib/rive/runtime.ts`.
