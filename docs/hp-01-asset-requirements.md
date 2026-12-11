# Homepage asset requirements (HP-01 → HP-02)

The redesigned homepage currently runs entirely on local assets. The items below are
either missing or are stand-ins that should be replaced with licensed or commissioned
photography before launch. Nothing here blocks the current build.

Treatment applied in code to every photograph: a 70% dark emerald-black overlay
(`#07110f`) plus a bottom gradient. Supply images **without** baked-in darkening or text.

## 1. Missing: Agriculture & Sustainability (Investment Landscape, theme 07)

| | |
|---|---|
| Used in | `src/data/landscape.ts` → theme 07 (currently falls back to procedural `SectorArt`) |
| Filename | `public/images/Investment Section home/agriculture-sustainability.jpg` |
| Aspect / size | Portrait-leaning, min. 1600 × 2000 px (cards crop both tall-narrow and wide) |
| Subject | Considered, architectural view of cultivated land: terraced fields, precision rows or a modern greenhouse structure. Calm, overcast or low-sun light. No people facing camera, no logos, no farm machinery branding. |
| Prompt (if generated) | "Aerial architectural photograph of precision-planted agricultural terraces at dusk, deep green and muted emerald tones, soft overcast light, minimal composition, editorial, no people, no text" |

Once supplied, add `image: photo("agriculture-sustainability.jpg")` and a focal `position` to theme 07.

## 2. Optional: hero slides 1 and 2 (photographic alternative)

Slides currently use coded artwork (`art/hero/ArchitectureArt.tsx`, `InvestmentsArt.tsx`).
`HeroSlideV2.image` is already supported if real photography is preferred.

| Slide | Filename | Aspect | Subject |
|---|---|---|---|
| 01 Corporate Identity | `public/images/hero/hero-architecture.jpg` | 4:5, min. 1400 × 1750 | Contemporary corporate façade at dusk, emerald accent light, strong vertical lines |
| 02 Strategic Investments | `public/images/hero/hero-investments.jpg` | 4:5, min. 1400 × 1750 | Calm interior of a modern atrium or colonnade, metallic and glass surfaces |

Prompt pattern: "Editorial architectural photograph, [subject], obsidian and muted emerald palette, soft directional light, minimal, premium institutional mood, no people, no text, no logos".

## 3. Optional: entrepreneurial workspace (Partnerships, Section 09)

The "Entrepreneurs & Innovators" panel currently reuses `ab-governance.jpg`.

| | |
|---|---|
| Filename | `public/images/partnerships-entrepreneurs.jpg` |
| Aspect / size | 3:4, min. 1200 × 1600 |
| Subject | Bright, considered workspace or studio: drawings, models or prototypes on a table, hands only or no people |

## Provenance note

Most photographs reused on the homepage (`/public/images/*`) came with the original
repository; their licences are not verified here. See `docs/image-credits.md` and confirm
rights before launch. `public/data/globe-land.json` is derived from Natural Earth (public domain).
