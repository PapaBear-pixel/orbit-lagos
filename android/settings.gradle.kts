pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
        // PICO Spatial SDK artifacts (com.pico.spatial.core etc.) are
        // resolved from the repositories configured by the official
        // PICO template / PICO CLI setup. See android/README.md.
        maven { url = uri("https://maven.picoxr.com/repository/maven-public/") }
    }
}
rootProject.name = "orbit-lagos"
include(":app")
