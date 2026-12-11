package com.papabear.orbitlagos

/**
 * Ada — the in-app AI guide. Mirrors the web build (web/app.js).
 *
 * Ships with a local, offline answer engine over the atlas data, so the app
 * works with no API key. The frontier-model path is a documented hook: wire
 * [askFrontier] to an OpenAI-compatible chat-completions endpoint with a
 * user-supplied key (held in memory only, never persisted) to enter the
 * "Best Use of Frontier Models" category honestly.
 */
object AdaGuide {
    const val INTRO =
        "Hi, I'm Ada, your Lagos guide. Ask me about any place in the atlas — or tap a floating panel to explore it."
    private const val FALLBACK =
        "I know the eight places in this atlas best — try asking about the National Theatre, Makoko, Lekki Bridge, or the canopy walkway. Or tap any floating panel."
    private const val BEST =
        "The most-visited spot is the Lekki Conservation Centre canopy walkway — 401 metres of treetop walking. For culture, start at the National Theatre; for a sunset, take a boat to Tarkwa Bay."
    private const val FOOD =
        "Lagos runs on jollof, suya and amala. Balogun Market is the place to shop for fabric and lace; Freedom Park hosts food festivals through the year."
    private const val GETTING_AROUND =
        "Getting around Lagos means danfo buses, keke (tricycles) and ride-hailing. The lagoon crossings — like the Lekki-Ikoyi Bridge — save hours of traffic."

    fun answerLocal(question: String): String {
        val q = question.lowercase()
        if (q.startsWith("hello") || q.startsWith("hi") || q.startsWith("hey")) return INTRO
        if (q.contains("best") || q.contains("recommend") || q.contains("must see") || q.contains("top")) return BEST
        if (q.contains("food") || q.contains("eat") || q.contains("jollof") || q.contains("suya")) return FOOD
        if (q.contains("transport") || q.contains("traffic") || q.contains("danfo") || q.contains("taxi") || q.contains("bus")) return GETTING_AROUND
        for (lm in LANDMARKS) {
            if (lm.keywords.any { q.contains(it) } || q.contains(lm.name.lowercase())) {
                return "${lm.name} — ${lm.blurb}\n• ${lm.facts[0]}\n• ${lm.facts[1]}"
            }
        }
        return FALLBACK
    }

    /**
     * Frontier-model hook (not wired to a network call in this skeleton).
     * Implementation sketch: POST to an OpenAI-compatible
     * /v1/chat/completions endpoint with the atlas as the system prompt and
     * the user's question, using a key the user types in Settings.
     * Do NOT hard-code or ship an API key.
     */
    suspend fun askFrontier(question: String, apiKey: String, model: String): String {
        // TODO: implement with OkHttp/Retrofit once the native project is
        // scaffolded by the PICO CLI; see web/app.js askFrontier() for the
        // exact request shape already working in the web build.
        return "Frontier-model answering is wired up in the web build; the native hook is here: $question"
    }
}
