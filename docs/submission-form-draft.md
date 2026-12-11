# Devpost submission form — draft text for Orbit Lagos

Copy into the Devpost submission form and adjust before submitting.
Deadline: 1 February 2027, 21:00 WAT.

## Project name

Orbit Lagos — a spatial atlas of Lagos, Nigeria

## Tagline

Eight Lagos landmarks float around you in 3D space — explore them, pin
them, and ask Ada, the AI guide.

## Inspiration

Most XR demos show the same handful of Western cities. Lagos — Africa's
largest city, 20+ million people, built around a lagoon — barely exists in
spatial computing. I wanted a first taste of Lagos in space: not a flat
list of places, but a room you can move through, where the National
Theatre, Makoko's floating community, the Lekki canopy walkway and five
other landmarks live as places around you. I built it from Lagos, for
anyone who has never been.

## What it does

- Eight landmarks float in a 3D sky-space. Drag to orbit, scroll to zoom.
- Tap a panel to open its story and facts (history, numbers, what to know).
- Pin up to three landmarks as floating windows at once — a multi-window
  spatial layout, like PICO's.
- A guided tour flies you from place to place automatically.
- Ada, the built-in AI guide, answers questions about Lagos from the atlas
  — and, if you add an API key, from a frontier model instead.
- Category filters (Culture, Modern, Nature, Markets) and a live Lagos
  clock.

## How I built it

- **Track:** Android track (Kotlin + PICO Spatial SDK).
- **Agentic workflow:** built with an AI coding agent (Muse) following the
  PICO CLI workflow — the agent wrote the code with me, from the spatial
  layout down to the guide's answer engine.
- **Web demo:** vanilla JavaScript + Three.js (vendored, works offline),
  no build step, no headset — the same experience in any browser.
- **Native build:** Kotlin + PICO Spatial SDK (Core/UI/Sense packs):
  `DefaultWindowContainer` for the atlas home, volumetric
  `WindowContainer`s for pinned landmark windows, and a mixed-immersion
  `Stage` for the guided tour.
- **Frontier models:** Ada answers locally by default; with a
  user-supplied key she calls an OpenAI-compatible chat model with the
  atlas as context (key held in memory only, never stored).
- No headset was used at any point; the native target is the official PICO
  emulator.

## Challenges

- No Android Studio / JDK on the build machine, so the native Kotlin code
  is a skeleton written from the Spatial SDK docs — the APK is built via
  the official PICO CLI setup on a machine with Android Studio.
- Making a spatial layout feel like a place, not a menu: panel spacing,
  camera easing and the 5-second tour dwell took the most iteration.
- Keeping Ada honest: she must never invent Lagos facts, so her local
  answers come only from the atlas data, and the model path is grounded
  with the same atlas as context.

## Accomplishments I'm proud of

- A complete spatial experience that runs anywhere in 2 minutes with zero
  install — and a faithful native PICO port path for the same content.
- An AI guide that works fully offline and upgrades transparently to a
  frontier model.
- A Lagos story told in spatial computing, built from Lagos.

## What I learned

- PICO's spatial containers map cleanly onto real UX: a home window, a
  few volumetric windows, one full-space stage — three primitives cover
  the whole app.
- Agentic development works best with a tight loop: one prompt, one
  verifiable result, then the next.

## What's next

- Build the APK in Android Studio and verify on the PICO emulator.
- Add 3D landmark models (GLB/USDZ) to the native build.
- More cities: a spatial atlas series — Accra, Nairobi, Dakar.
- Voice input for Ada, and Yoruba/Pidgin answers.

## Track and categories

- **Track:** Android Track Submission
- **Categories:** Best Use of Agentic Workflow; Best Use of Frontier Models

## Built with

Kotlin, PICO Spatial SDK, PICO CLI, Three.js, JavaScript, Muse (AI coding
agent).

## Links

- GitHub repo: [add after pushing — e.g. https://github.com/PapaBear-pixel/orbit-lagos]
- APK: [attach as a GitHub release]
- Demo video: [add YouTube link — under 3 minutes, emulator capture]
