# Orbit Lagos — a spatial atlas of Lagos, Nigeria

**Build with AI — PICO Space Program** · Android track · $51,000 prize pool
· Deadline: **1 February 2027, 21:00 WAT** (12:00 PST)
· Hackathon page: https://pico-space-program.devpost.com/
· Entrant: Peter Maduneme (PapaBear-pixel), solo

Eight Lagos landmarks float around you in 3D space. Drag to orbit, click a
panel to open its story, pin up to three windows in space at once, take a
guided tour — and ask **Ada**, the built-in AI guide, anything about Lagos.

> ⚠️ **Eligibility flag — read first:** the hackathon's eligible countries
> are the US, Canada (excl. Quebec), EU/EEA, UK, Switzerland, Türkiye and a
> list of European states. **Nigeria is not listed.** Peter registered as
> "Other". The official rules say teams may include non-eligible members, but
> the team's representative must be eligible and prizes go to eligible
> members only — so a **solo Nigerian entrant is very likely not
> prize-eligible**. This project was built anyway, as instructed, and the
> gap is flagged here and in `SUBMISSION-CHECKLIST.md`. Joining a team with
> an eligible representative is the only route to prize eligibility.

## What it is

| Piece | Status | Where |
|---|---|---|
| Working demo (browser, no headset) | ✅ Runs today | `web/` |
| Native PICO build (Kotlin + Spatial SDK) | 🟡 Skeleton, uncompiled | `android/` |
| Demo video (<3 min, emulator) | ❌ Needs Peter | — |
| Devpost submission | ❌ Needs Peter | — |

## Run the demo (2 minutes, no install beyond Python or Node)

```bash
cd web
python3 -m http.server 8137
# open http://localhost:8137 in Chrome / Edge / Firefox
```

Or with Node:

```bash
cd web
npx serve .
```

No build step, no API key, no headset. Three.js is vendored in
`web/vendor/` so the demo works offline once downloaded. Requires WebGL.

### How to use it

- **Drag** to orbit the space · **scroll / pinch** to zoom.
- **Click a floating panel** to open a landmark's story and facts.
- **Pin as floating window** — up to 3 landmarks stay open in space at
  once (multi-window spatial layout, like PICO's).
- **Guided tour** flies you from place to place automatically.
- **Ada (bottom right)** answers questions about Lagos from the atlas.
  Optional: in her Settings, add an OpenAI-compatible API key (kept in
  memory only, never saved) and she answers via a frontier model instead —
  that is the honest "Best Use of Frontier Models" path.
- **Filters** (top left) show one category at a time: Culture, Modern,
  Nature, Markets.

## Project layout

```
pico/
├── README.md                    ← this file
├── SUBMISSION-CHECKLIST.md      ← what is done / what Peter must still do
├── LICENSE                      ← MIT
├── web/                         ← the working demo (primary deliverable)
│   ├── index.html               ← HUD, filters, detail panel, Ada chat
│   ├── app.js                   ← Three.js scene, orbit, tour, Ada
│   ├── styles.css
│   ├── data/landmarks.json      ← 8 landmarks + Ada's knowledge
│   └── vendor/three.module.min.js  ← vendored Three.js r160 (MIT)
├── android/                     ← native PICO port (skeleton, see its README)
│   ├── settings.gradle.kts / build.gradle.kts
│   └── app/
│       ├── build.gradle.kts     ← PICO Spatial SDK deps (Core/UI/Sense)
│       └── src/main/
│           ├── AndroidManifest.xml
│           ├── res/values/strings.xml
│           └── java/com/papabear/orbitlagos/
│               ├── OrbitLagosApplication.kt
│               ├── Main.kt      ← WindowContainer / Stage spatial layout
│               ├── Landmarks.kt ← same 8 landmarks as the JSON
│               └── AdaGuide.kt  ← Ada: local answers + frontier hook
└── docs/
    ├── testing-instructions.md  ← judges' install/run steps
    └── submission-form-draft.md ← text for the Devpost form
```

## How it was built (for the Devpost form)

Built with an AI coding agent (Muse) and the PICO CLI workflow — the
"Best Use of Agentic Workflow" category. The web demo is vanilla JS +
Three.js; the native path is Kotlin + the PICO Spatial SDK (Core/UI/Sense
packs), using `DefaultWindowContainer`, volumetric `WindowContainer`s and a
mixed-immersion `Stage`, per the Spatial SDK 6.1.9 docs. No headset was
used at any point; the demo runs in a browser and the native target is the
official PICO emulator.

## Judging criteria addressed

- **Innovation & Creativity (25%)** — a spatial atlas of a city most XR
  demos ignore; landmarks as places in a room, not a flat list.
- **Spatial Experience Design (25%)** — orbit/zoom navigation, pinned
  multi-window layout, guided tour, onboarding help overlay.
- **Technical Implementation (25%)** — runs in any browser with zero
  install; native Kotlin skeleton follows the real Spatial SDK APIs;
  Ada works offline and upgrades to a frontier model with a key.
- **Polish & Presentation (25%)** — cohesive Lagos-at-dusk visual theme,
  live Lagos clock, procedural skyline artwork, full submission docs.

## Links

- Devpost: https://pico-space-program.devpost.com/
- Rules: https://pico-space-program.devpost.com/rules
- PICO developer docs: https://developer.picoxr.com/
- PICO Space Program setup: https://picospaceprogram.com
- Discord (required by submission): https://discord.gg/bCFgjmjKCr
