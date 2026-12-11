package com.papabear.orbitlagos

/**
 * Landmark data — identical content to web/data/landmarks.json.
 * Keep the two in sync; the JSON is the source of truth for the web build.
 */
data class Landmark(
    val id: String,
    val name: String,
    val category: String,
    val area: String,
    val year: String,
    val blurb: String,
    val facts: List<String>,
    val keywords: List<String>,
)

val LANDMARKS = listOf(
    Landmark(
        "national-theatre", "National Theatre", "Culture", "Iganmu", "1976",
        "Nigeria's cultural crown jewel — a 5,000-seat auditorium shaped like a military cap, built for FESTAC '77.",
        listOf(
            "Built in 1976 for the Second World Black and African Festival of Arts and Culture (FESTAC '77).",
            "Its distinctive shape is modelled on a Nigerian military cap.",
            "Currently undergoing a major renovation into a creative-industry hub.",
        ),
        listOf("festac", "theatre", "culture", "1977"),
    ),
    Landmark(
        "lekki-bridge", "Lekki-Ikoyi Link Bridge", "Modern", "Lekki", "2013",
        "A 1.36 km cable-stayed bridge glowing over the lagoon — the postcard shot of modern Lagos.",
        listOf(
            "Opened in May 2013, linking Lekki Phase 1 with Ikoyi.",
            "1.36 km long, with a 9-metre-wide walkway popular with joggers at dawn.",
            "Its pylon and cables are lit at night and visible across the lagoon.",
        ),
        listOf("bridge", "lekki", "ikoyi", "lagoon"),
    ),
    Landmark(
        "makoko", "Makoko Floating Community", "Culture", "Yaba", "1800s",
        "The 'Venice of Africa' — a community of stilt houses on the lagoon, reached only by canoe.",
        listOf(
            "Founded in the 19th century by fishermen from Togo and Benin.",
            "Homes stand on stilts above the Lagos Lagoon; canoes are the main transport.",
            "Its floating school, designed by Kunlé Adeyemi, won international design awards.",
        ),
        listOf("makoko", "floating", "venice", "canoe", "stilt"),
    ),
    Landmark(
        "eko-atlantic", "Eko Atlantic City", "Modern", "Victoria Island", "2009–",
        "A new city rising from the Atlantic — 10 sq km of reclaimed land protected by the Great Wall of Lagos.",
        listOf(
            "Built on land reclaimed from the Atlantic Ocean, starting in 2009.",
            "Protected by the 8.5 km 'Great Wall of Lagos' sea defence.",
            "Designed to house 250,000 residents and 150,000 daily workers.",
        ),
        listOf("eko", "atlantic", "reclaimed", "wall"),
    ),
    Landmark(
        "freedom-park", "Freedom Park", "Culture", "Lagos Island", "2010",
        "A former colonial prison turned into Lagos's liveliest open-air stage for music, art and food.",
        listOf(
            "Opened in 2010 on the site of the old Broad Street Prison (built 1882).",
            "Hosts concerts, festivals, book readings and food markets year-round.",
            "Its museum cells tell the story of Nigeria's independence struggle.",
        ),
        listOf("freedom", "park", "prison", "music", "festival"),
    ),
    Landmark(
        "lekki-conservation", "Lekki Conservation Centre", "Nature", "Lekki", "1990",
        "78 hectares of rainforest in the city — and Africa's longest canopy walkway, 401 metres up in the trees.",
        listOf(
            "Established in 1990 by the Nigerian Conservation Foundation.",
            "The canopy walkway is 401 m long and 22.5 m high — the longest in Africa.",
            "Home to mona monkeys, crocodiles, and over 200 bird species.",
        ),
        listOf("conservation", "forest", "canopy", "monkey", "nature"),
    ),
    Landmark(
        "balogun-market", "Balogun Market", "Markets", "Lagos Island", "1800s",
        "West Africa's biggest market — a maze of colour, fabric and bargaining that never sleeps.",
        listOf(
            "One of the largest markets in West Africa, famous for textiles and lace.",
            "Its narrow lanes hold thousands of stalls stacked several storeys high.",
            "Bargaining is expected — the first price is never the final price.",
        ),
        listOf("balogun", "market", "fabric", "shopping", "bargain"),
    ),
    Landmark(
        "tarkwa-bay", "Tarkwa Bay Beach", "Nature", "Lagos Harbour", "—",
        "A sheltered island beach reached only by boat — calm water, surfers and the city's best sunsets.",
        listOf(
            "Only reachable by boat from Victoria Island or Marina — no road access.",
            "Sheltered by the harbour breakwater, so the waves are gentle enough for beginners.",
            "A favourite weekend escape, with surf schools and beach shacks.",
        ),
        listOf("tarkwa", "beach", "surf", "island", "boat"),
    ),
)
