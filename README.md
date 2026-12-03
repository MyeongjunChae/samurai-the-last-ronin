# SAMURAI — The Last Ronin

A cinematic, interactive samurai story told across six chapters in a single persistent 3D scene. Built with Next.js, React Three Fiber and GSAP, the experience follows a masterless warrior through a rain-soaked village, a silent bamboo forest, a shrine, an enemy fortress, a final duel and a sunrise ending.

The entire world — characters, architecture, weather, textures and ambient audio — is generated procedurally in the browser. No third-party 3D models, photography or sound recordings are used.

## Highlights

- **Six chapters, one continuous canvas** — the camera, fog, sky and lighting morph between scenes as you scroll.
- **Procedural samurai and enemy** — articulated low-poly characters with cloth simulation, sword drawing, guard and clash choreography.
- **Atmosphere** — rain, sakura petals, drifting leaves, sparks, fog banks, moon glow and light shafts.
- **Cinematic UI** — chapter rail, scroll progress, chapter dialog, keyboard navigation, reduced-motion support and an optional procedural ambient soundtrack.
- **Graceful fallback** — if WebGL is unavailable, an original SVG "static edition" keeps the full story readable.
- **Adaptive quality** — mobile, low-core and software-rendered devices automatically drop resolution, shadows and post-processing.

## Tech stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 16 (App Router, Turbopack) |
| Language | TypeScript, React 19 |
| 3D | Three.js, React Three Fiber, drei, postprocessing |
| Motion | GSAP + ScrollTrigger, Lenis |
| UI | Hand-written CSS, Lucide icons |
| Fonts | Self-hosted Cormorant Garamond + Manrope via Fontsource |
| Tests | Playwright, axe-core |

## Getting started

Requirements: Node.js 20.9 or newer and npm.

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm run start
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |
| `npm run test:e2e` | Playwright end-to-end suite (starts the production server if needed) |
| `npm run audit` | `npm audit --audit-level=high` |

## Configuration

Copy `.env.example` to `.env.local` only if you need a public deployment URL:

```bash
NEXT_PUBLIC_SITE_URL=https://your-domain.example
```

When set, the value is used for canonical URLs, Open Graph metadata and the sitemap. When unset, the site stays `noindex` and no canonical URL is emitted. Never put secrets in `NEXT_PUBLIC_*` variables; this project requires none.

## Project structure

```text
app/                 App Router entry, global styles, metadata, robots, sitemap, icon
components/
  CinematicExperience.tsx   Intro, fallback orchestration, GSAP/Lenis wiring
  three/                    Persistent canvas, camera, world, scenes, characters, effects
  ui/                       Header, chapter UI, dialogs, story sections, fallback
lib/                 Chapter copy, cinematic state, geometry, textures, audio, scroll
public/assets/       Original SVG fallback scenes and OG poster
tests/               Playwright experience, responsive, accessibility and security tests
docs/                Asset manifest, security audit, performance and QA reports
```

## Chapters

1. **The Forgotten Village** — a rain-soaked homecoming.
2. **The Silent Forest** — bamboo, torii and drifting leaves.
3. **The Ronin's Oath** — shrine, sakura and the weight of a promise.
4. **The Enemy Fortress** — torchlight and the burned village's answer.
5. **The Final Duel** — moonlight, wet stone and steel.
6. **The Last Ronin** — sunrise, and the beginning of another legend.

All story copy lives in `lib/chapters.ts`.

## Accessibility

- Semantic landmarks, one `h1`, ordered headings and a skip link.
- Full keyboard operation for navigation, chapter rail and dialogs; visible focus rings.
- `prefers-reduced-motion` disables parallax, camera drift and non-essential animation.
- WCAG 2.2 AA axe scan passes with no serious or critical violations in the tested states.
- Optional audio is muted by default and only starts after an explicit press.

## Performance and quality tiers

- High tier: up to 1.75 DPR, shadows, bloom and vignette, higher particle counts.
- Low tier: 1.0 DPR, no shadows, no post-processing, reduced particle counts.
- Force a tier for QA or slow devices with `?quality=high` or `?quality=low`.
- Only the active chapter group is rendered, keeping draw calls bounded.
- See [docs/PERFORMANCE.md](docs/PERFORMANCE.md) for measured numbers and methodology.

## Security

Production responses include a strict CSP, HSTS, `X-Frame-Options: DENY`, `nosniff`, a restrictive Permissions Policy and no `X-Powered-By` header. Source maps are disabled, no HTML is injected and no secrets are required. Details are in [docs/SECURITY-AUDIT.md](docs/SECURITY-AUDIT.md).

## Testing

```bash
npm run test:e2e
```

The suite covers canvas startup, all six chapters, navigation and ending CTAs, mobile layout, 15 viewport widths, reduced motion, keyboard focus, forced WebGL failure, the sound toggle, security headers and an axe WCAG 2.2 AA scan. Results and limitations are recorded in [docs/QA-REPORT.md](docs/QA-REPORT.md).

## Assets

Every visual and audio asset is original to this project: procedural Three.js geometry and canvas textures, hand-authored SVG backdrops, an SVG favicon and a generated OG poster. See [docs/ASSET-MANIFEST.md](docs/ASSET-MANIFEST.md).

## Known limitations

- Verified in Chromium (desktop and emulated mobile) only; Safari and Firefox were not part of the automated run.
- No physical-device testing was performed.
- The production `metadataBase` warning remains until `NEXT_PUBLIC_SITE_URL` is configured at deploy time.
- The intro waits for the first WebGL frame, so very slow software renderers may take several seconds to reveal the canvas.

## License

The source code is provided for portfolio and demonstration purposes. The story, artwork and generated assets are original work; please do not redistribute them as your own.
