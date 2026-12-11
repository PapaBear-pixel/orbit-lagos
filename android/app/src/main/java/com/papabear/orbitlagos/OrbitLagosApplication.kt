package com.papabear.orbitlagos

import android.app.Application
import com.pico.spatial.SpatialAppScope
import com.pico.spatial.launch

/**
 * Orbit Lagos — PICO Space Program, Android track.
 *
 * Entry point for the native PICO build. The spatial app is declared in
 * Main.kt (SpatialAppScope::mainApp): a 2D default window for the atlas,
 * volumetric windows for pinned landmarks, and a full-space Stage for the
 * guided tour — the same experience as the working web build in web/.
 *
 * NOTE: this module is a faithful skeleton generated from the PICO Spatial
 * SDK docs (Spatial SDK 6.1.9). It has NOT been compiled here (no Android
 * Studio / JDK on this machine). The supported path is the official one:
 * run the PICO CLI setup prompt from picospaceprogram.com, which scaffolds
 * the template project, then copy these files over it and build the APK in
 * Android Studio against the PICO emulator. See android/README.md.
 */
class OrbitLagosApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        launch(SpatialAppScope::mainApp)
    }
}
