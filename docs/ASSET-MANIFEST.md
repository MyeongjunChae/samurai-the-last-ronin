# Asset Manifest

All assets in this project are original and generated either procedurally at runtime or as hand-authored SVG. No third-party photography, 3D models, textures or audio recordings are included. No image-generation service was used.

## Public files

| Path | Dimensions | Size | Purpose |
| --- | --- | --- | --- |
| `public/assets/images/og-poster.png` | 1200 × 630 | 207,571 B | Open Graph / Twitter card image |
| `public/assets/images/og-poster.svg` | 1200 × 630 | 3,744 B | Editable source for the OG poster |
| `public/assets/images/village.svg` | 1600 × 1000 | 4,999 B | Static fallback backdrop, Chapter I |
| `public/assets/images/bamboo-forest.svg` | 1600 × 1000 | 3,992 B | Static fallback backdrop, Chapter II |
| `public/assets/images/shrine.svg` | 1600 × 1000 | 4,507 B | Static fallback backdrop, Chapter III |
| `public/assets/images/castle.svg` | 1600 × 900 | 4,524 B | Static fallback backdrop, Chapter IV |
| `public/assets/images/final-duel.svg` | 1600 × 1000 | 5,503 B | Static fallback backdrop, Chapter V |
| `public/assets/images/sunrise.svg` | 1600 × 1000 | 4,717 B | Static fallback backdrop, Chapter VI |
| `app/icon.svg` | 64 × 64 viewBox | — | Favicon and Apple touch icon |

The SVG fallbacks are loaded only by the accessible static edition. They are never fetched by the WebGL path.

## Typography

Self-hosted through Fontsource packages, so no runtime request is made to Google Fonts.

| Family | Weights | Package |
| --- | --- | --- |
| Cormorant Garamond | 400, 400 italic, 500, 600, 700 | `@fontsource/cormorant-garamond` |
| Manrope | 300, 400, 500, 600 | `@fontsource/manrope` |

## Procedural 3D assets

| Module | Generated content |
| --- | --- |
| `components/three/characters/SamuraiCharacter.tsx` | Ronin and enemy bodies, armor, cloth, swords and animation rig |
| `components/three/primitives/JapaneseHouse.tsx` | Village houses, roofs, windows and lanterns |
| `components/three/primitives/EnvironmentProps.tsx` | Torii gates, pagodas, stone lanterns, moons, fog banks, light shafts, trees, torches |
| `components/three/primitives/Glow.tsx` | Additive glow sprites |
| `components/three/scenes/*.tsx` | Six chapter environments and their lighting |
| `components/three/effects/*.tsx` | Rain, sakura petals, forest leaves and sword sparks |
| `components/three/Atmosphere.tsx` | Sky gradient, stars, fog and global light response |
| `lib/geometry.ts` | Cloth mesh, trapezoid roofs and light-shaft geometry |
| `lib/textures.ts` | Canvas-generated wood, roof tile, paper, petal and glow textures |

## Audio

`lib/audio.ts` synthesizes the optional ambient bed with the Web Audio API: three detuned oscillators (41.2 / 61.8 / 82.4 Hz), an LFO and filtered brown-noise wind. No audio files are downloaded, and playback starts only after the user enables sound.

## Third-party runtime

JavaScript dependencies are listed in `package.json` and pinned in `package-lock.json`. The Three.js post-processing stack ships its own shader code; no external texture or environment map is fetched.

## Provenance

- 3D geometry, shaders configuration, textures and audio: authored for this project.
- SVG backdrops, favicon and OG poster: authored for this project.
- Fonts: open-source Fontsource distributions under their respective licenses (SIL Open Font License).
- Story text: original English copy, stored in `lib/chapters.ts`.
