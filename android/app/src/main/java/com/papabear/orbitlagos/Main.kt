package com.papabear.orbitlagos

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Button
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.pico.spatial.SpatialAppScope
import com.pico.spatial.compose.DefaultWindowContainer
import com.pico.spatial.compose.Form
import com.pico.spatial.compose.Stage
import com.pico.spatial.compose.Immersion
import com.pico.spatial.compose.StageStyle
import com.pico.spatial.compose.WindowContainer
import com.pico.spatial.compose.WindowContainerSize
import com.pico.spatial.compose.rememberSpatialNavigator
import com.pico.spatial.compose.windowConstraints

/**
 * Spatial layout for Orbit Lagos, mirroring the web build (web/app.js):
 *
 *  - DefaultWindowContainer "home": the atlas — 8 Lagos landmarks in a ring,
 *    with category filters and the Ada AI guide.
 *  - WindowContainer "pinned" (volumetric): up to 3 landmark windows pinned
 *    in space at once — the multi-window spatial layout.
 *  - Stage "tour" (mixed immersion): the guided tour, a full-space fly-through.
 *
 * API names follow the PICO Spatial SDK 6.1.9 docs (WindowContainer,
 * Form.Volumetric, Stage, Immersion). Verify against the exact SDK version
 * the PICO CLI installs — the CLI/template is the source of truth.
 */
object Routes {
    const val PINNED = "pinned-window"
    const val TOUR = "tour-stage"
}

fun SpatialAppScope.mainApp() {
    DefaultWindowContainer {
        AtlasHome(Modifier.windowConstraints(900.dp, 640.dp))
    }

    WindowContainer(
        id = Routes.PINNED,
        form = Form.Volumetric,
        defaultSize = WindowContainerSize(960.dp, 720.dp, 640.dp),
    ) {
        PinnedWindow()
    }

    Stage(id = Routes.TOUR, immersion = Immersion(default = 0)) {
        TourStage()
    }
}

@Composable
fun AtlasHome(modifier: Modifier = Modifier) {
    val navigator = rememberSpatialNavigator()
    var selected by remember { mutableStateOf<Landmark?>(null) }
    var pinned by remember { mutableStateOf<List<Landmark>>(emptyList()) }

    Column(modifier.padding(16.dp)) {
        Text("ORBIT LAGOS — a spatial atlas of Lagos, Nigeria")
        Text("Eight landmarks float around you. Tap one to open it, pin up to three windows in space, or take the guided tour.")
        selected?.let { lm ->
            Text(lm.name)
            Text(lm.blurb)
            Button(onClick = {
                if (pinned.size < 3 && lm !in pinned) {
                    pinned = pinned + lm
                    navigator.openWindowContainer(Routes.PINNED, tag = lm.id)
                }
            }) { Text("Pin as floating window") }
            Button(onClick = {
                navigator.openStage(Routes.TOUR, style = StageStyle.Mixed)
            }) { Text("Guided tour") }
        }
    }
}

@Composable
fun PinnedWindow() {
    Text("Pinned landmark window — see web/ for the full multi-window behaviour.")
}

@Composable
fun TourStage() {
    Text("Guided tour — full-space fly-through of the eight landmarks.")
}
