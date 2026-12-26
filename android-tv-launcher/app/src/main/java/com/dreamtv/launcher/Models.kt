package com.dreamtv.launcher

import android.graphics.drawable.Drawable

enum class ThemeMode(val key: String) {
    GLASS("glass"),
    CINEMATIC("cinematic"),
    MINIMAL("minimal");

    companion object {
        fun fromKey(value: String?): ThemeMode =
            values().firstOrNull { it.key == value } ?: GLASS
    }
}

data class LauncherApp(
    val packageName: String,
    val label: String,
    val banner: Drawable?,
    val icon: Drawable?,
    val isPinned: Boolean,
    val isSystem: Boolean
)

data class WatchNextItem(
    val id: Long,
    val title: String,
    val packageName: String,
    val posterUri: String?,
    val intentUri: String?,
    val progressPercent: Int
)

data class WallpaperSpec(
    val id: String,
    val drawableRes: Int,
    val titleEn: String,
    val titleAr: String
)
