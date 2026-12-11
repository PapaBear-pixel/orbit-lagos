# Orbit Lagos — native PICO build (Android track)

This folder is the **native PICO port path** for Orbit Lagos. The working demo
you can run today is the web build in `../web/` — same content, same
interactions, running in a browser with no headset.

The native build targets the PICO Spatial SDK (Kotlin, Android Studio) and
the official PICO emulator. It is a **skeleton**: it was written from the
PICO Spatial SDK 6.1.9 docs and has **not** been compiled on this machine
(no JDK / Android Studio here). Do not try to build it as-is and expect a
working APK — follow the supported path below.

## Supported path (do this on a machine with Android Studio)

1. Create a PICO developer account at https://developer.picoxr.com (required).
2. Go to https://picospaceprogram.com, pick **Android app**, and paste the
   official setup prompt into your AI coding agent (Claude Code / Codex /
   Cursor / Copilot). That prompt installs the PICO CLI (`@picoxr/pico-cli`),
   scaffolds the template project, and provisions a PICO Emulator device.
   It ends with a solar-system smoke test running on the emulator.
3. Copy the files from this folder over the scaffolded template, keeping the
   template's Gradle wrapper, `local.properties`, and SDK versions. Pin the
   PICO Spatial SDK versions in `app/build.gradle.kts` to the ones the CLI
   installed (the `6.1.9` here is the documented version at time of writing).
4. In Android Studio: **Build → Build APK**, install the APK on the PICO
   Emulator, and verify the atlas opens, panels respond, and the tour runs.
5. Record a <3 min demo video of the emulator (screen capture) for Devpost.

## What the native code does

- `OrbitLagosApplication.kt` — `launch(SpatialAppScope::mainApp)` on create.
- `Main.kt` — spatial layout: `DefaultWindowContainer` (atlas home),
  volumetric `WindowContainer` (up to 3 pinned landmark windows),
  `Stage` with mixed immersion (guided tour).
- `Landmarks.kt` — the 8 Lagos landmarks; identical content to
  `web/data/landmarks.json`.
- `AdaGuide.kt` — Ada, the AI guide: offline local answers, plus a
  documented frontier-model hook (same request shape as `web/app.js`).

## Known gaps

- Not compiled; SDK API names must be verified against the exact SDK version
  the CLI installs (template is the source of truth).
- No 3D model assets yet — the native UI is Compose panels; the web build's
  procedural skyline textures are the visual reference.
- The APK does not exist yet — it is produced by step 4 above.
