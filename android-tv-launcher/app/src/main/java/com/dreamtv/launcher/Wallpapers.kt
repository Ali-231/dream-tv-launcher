package com.dreamtv.launcher

object Wallpapers {

    const val DEFAULT_ID = "wp_01_fjord"

    val ALL: List<WallpaperSpec> = listOf(
        WallpaperSpec("wp_01_fjord", R.drawable.wp_01_fjord, "Nordic Fjord", "المضيق الشمالي"),
        WallpaperSpec("wp_02_desert", R.drawable.wp_02_desert, "Dusk Dunes", "كثبان الغسق"),
        WallpaperSpec("wp_03_aurora", R.drawable.wp_03_aurora, "Emerald Aurora", "الشفق الزمردي"),
        WallpaperSpec("wp_04_canyon", R.drawable.wp_04_canyon, "Silent Canyon", "الوادي الصامت"),
        WallpaperSpec("wp_05_harbor", R.drawable.wp_05_harbor, "Blue Harbor", "المرفأ الأزرق"),
        WallpaperSpec("wp_06_forest", R.drawable.wp_06_forest, "Mist Forest", "غابة الضباب"),
        WallpaperSpec("wp_07_galaxy", R.drawable.wp_07_galaxy, "Deep Nebula", "السديم العميق"),
        WallpaperSpec("wp_08_kyoto", R.drawable.wp_08_kyoto, "Kyoto Rain", "مطر كيوتو"),
        WallpaperSpec("wp_09_coast", R.drawable.wp_09_coast, "Glass Coast", "الساحل الزجاجي"),
        WallpaperSpec("wp_10_alps", R.drawable.wp_10_alps, "Alpine Ridge", "قمة الألب")
    )

    fun find(id: String): WallpaperSpec =
        ALL.firstOrNull { it.id == id } ?: ALL.first()
}
