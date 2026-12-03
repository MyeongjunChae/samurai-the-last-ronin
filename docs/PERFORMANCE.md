# Performance Report

Date: 2026-12-03
Build: Next.js 16.4.6 production (`npm run build`, `npm run start`)
Measured by: `perf-probe.mjs` (Playwright Chromium, `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`)

## Test machine

| Item | Value |
| --- | --- |
| OS | Windows (x64) |
| CPU | 16 logical cores |
| GPU | Intel UHD Graphics 730 (integrated, 1 GB shared) |
| Browser | Chromium bundled with Playwright, ANGLE D3D11 |
| Viewport | 1440 × 900, device pixel ratio 1 |
| Network | localhost |

This is an entry-level integrated GPU. It is a deliberately pessimistic target; a discrete GPU should score substantially higher. Numbers below are single-run observations, not averages of many runs.

## Load timing

| Metric | High tier | Low tier |
| --- | --- | --- |
| DOMContentLoaded | 406 ms | 390 ms |
| Load event | 1,926 ms | 1,784 ms |
| First Contentful Paint | 4,456 ms | 2,164 ms |
| Canvas mounted | 4,538 ms | 2,230 ms |
| Intro reveal (first frame ready) | 9,074 ms | 7,063 ms |
| JS heap after load | 25 MB | 23 MB |

The intro deliberately waits for the first rendered frame, so the reveal time includes shader compilation on first visit. Subsequent visits benefit from the browser cache for the ~298 KB gzip Three.js chunk, though GPU shader programs are still compiled per session.

## Frame rate

Measured over 180 consecutive frames after the intro, idle at the hero.

| Tier | Average | Median | p95 | Effective FPS |
| --- | --- | --- | --- | --- |
| High (shadows + bloom + vignette) | 83.1 ms | 50.0 ms | 133.4 ms | 12.0 |
| Low (no shadows, no post) | 29.8 ms | 33.3 ms | 50.0 ms | 33.6 |

Headless Chromium appears to cap frame delivery near 30 FPS (the low-tier median is exactly 33.3 ms), so the low-tier figure should be read as "at or above the 30 FPS cap", not a precise ceiling. The high tier is genuinely GPU-bound on this adapter.

**Recommendation:** a discrete GPU (or Apple Silicon) is recommended for the full high-tier look. On integrated graphics, use `?quality=low` for a smooth ~30 FPS experience without bloom or shadows. The site also degrades automatically: `PerformanceMonitor` lowers DPR and disables post-processing when sustained frame rate declines, and mobile, low-core, low-memory and software-rendered devices start in the low tier.

## Bundle size

| Asset | Raw | Gzip |
| --- | --- | --- |
| Initial JavaScript (8 chunks) | 722 KB | **230 KB** |
| Initial CSS | 46 KB | **9 KB** |
| Lazy Three.js experience chunk | 1,108 KB | **298 KB** |
| All JS chunks combined | 1,830 KB | 526 KB |

The 3D payload is loaded only after the DOM and fallback story are painted, so first content is not blocked by WebGL code.

## Rendering budget

- Only the active chapter group is visible; inactive environments are excluded from the render list.
- Chapter I measured 255 draw calls and 8,832 triangles for the active scene in a high-tier probe.
- Bamboo stalks, leaves, rain and petals use instancing or line buffers.
- Textures are generated on canvas and cached in a module-level map; no image decodes are required.
- `frameloop` switches to `never` when the tab is hidden.
- Adaptive DPR, capped at 1.75 (high) or 1.0 (low).

## Optimizations applied

1. Software renderers (SwiftShader/llvmpipe) and mobile devices default to the low tier.
2. WebGL preflight context creation was removed; the canvas itself and its error boundary handle failure.
3. Only the active scene is rendered.
4. Shadows are disabled outside the high tier; shadow map type is the cheaper `PCFShadowMap`.
5. Post-processing is disabled for reduced-motion users, low tier and after performance decline.
6. Tone mapping is ACES Filmic with a fixed exposure to avoid per-frame adjustments.
7. Static story copy renders without JavaScript, so content is available before the 3D chunk arrives.

## Known costs and future work

- The high tier pays for one shadow pass plus a bloom chain at 1440 × 900; this is the dominant cost on integrated GPUs.
- The final-duel floor uses `MeshReflectorMaterial`, which adds a second scene render in that chapter. It is disabled on the low tier.
- Possible future gains: cascaded shadow maps, half-resolution bloom, occlusion culling for village props, and a WebGPU renderer.
- Real-user monitoring (Web Vitals) is not wired up; deploying with analytics would give field data beyond this single-machine lab measurement.
