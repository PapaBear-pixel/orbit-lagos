# Testing instructions — Orbit Lagos

For judges and for Peter. Two ways to test: the web demo (runs now, no
install) and the native PICO build (needs Android Studio + emulator).

## A. Web demo — runs in under 2 minutes

1. Download or clone the repo and open a terminal in the project root.
2. Serve the `web/` folder over HTTP (module scripts + `fetch` do not work
   from `file://`):
   ```bash
   cd web
   python3 -m http.server 8137
   ```
   (or `npx serve .`, or any static server.)
3. Open http://localhost:8137 in Chrome, Edge or Firefox (WebGL required).
4. You should see eight floating panels in a dark sky-space with a glowing
   ring at the centre and "ORBIT LAGOS" in the top left.

### What to try (about 3 minutes)

1. **Drag** to orbit; **scroll** to zoom.
2. Click the **National Theatre** panel — a detail card opens on the right
   with facts. Click **"Pin as floating window"** — the card stays in space.
3. Pin a second landmark, then **Guided tour** — the camera flies between
   landmarks, opening each one.
4. Use the **Culture / Nature** filters (top left) to show one category.
5. Open **Ada** (bottom right), ask "tell me about Makoko" — she answers
   from the atlas. Optional: in her Settings, paste an OpenAI-compatible
   API key and ask again to see the frontier-model path (the key is held in
   memory only and never saved or sent anywhere else).
6. **Reset view** returns to the home view; **? Help** explains the space.

### Expected behaviour

- All 8 panels visible and clickable; detail cards show the correct facts.
- Up to 3 pinned windows; the Pin button disables at 3 or for an already
  pinned landmark; "Unpin all" clears them.
- Tour advances every ~5 seconds and loops; any drag stops the tour.
- No console errors; no network calls except the optional model call.

## B. Native PICO build — Android Studio + emulator

> Status: skeleton, not yet compiled. See `android/README.md`.

1. Create a PICO developer account (https://developer.picoxr.com) and join
   the Discord (https://discord.gg/bCFgjmjKCr).
2. Run the official setup prompt at https://picospaceprogram.com (Android
   app) in your AI coding agent — this installs the PICO CLI and scaffolds
   the template project with a PICO Emulator device.
3. Copy this repo's `android/` files over the scaffolded template, keeping
   the template's Gradle wrapper and SDK versions.
4. Open the project in Android Studio, sync Gradle, then
   **Build → Build APK(s)**.
5. Install the APK on the PICO Emulator (`adb install`) and launch
   "Orbit Lagos".
6. Verify: the atlas home window opens; tapping a landmark opens its detail;
   pinning opens a volumetric window; the guided tour opens the mixed-
   immersion Stage.

## Environment notes

- Web demo: any modern desktop browser with WebGL; no account, no key,
  no headset. Three.js r160 is vendored in `web/vendor/` — no CDN needed.
- Native build: Android Studio + PICO Spatial SDK 6.1.9 (or the version the
  CLI installs) + PICO Emulator; a PICO developer account is required.
