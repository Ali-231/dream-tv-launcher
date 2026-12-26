package com.dreamtv.launcher

import android.content.Context

class Prefs(context: Context) {

    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    var themeMode: ThemeMode
        get() = ThemeMode.fromKey(prefs.getString(KEY_THEME, ThemeMode.GLASS.key))
        set(value) {
            prefs.edit().putString(KEY_THEME, value.key).apply()
        }

    var wallpaperId: String
        get() = prefs.getString(KEY_WALLPAPER, Wallpapers.DEFAULT_ID) ?: Wallpapers.DEFAULT_ID
        set(value) {
            prefs.edit().putString(KEY_WALLPAPER, value).apply()
        }

    var language: String
        get() = prefs.getString(KEY_LANG, "ar") ?: "ar"
        set(value) {
            prefs.edit().putString(KEY_LANG, if (value == "en") "en" else "ar").apply()
        }

    fun getPinnedPackages(): List<String> {
        val raw = prefs.getString(KEY_PINNED, "") ?: ""
        return raw.split(SEP).filter { it.isNotBlank() }
    }

    fun isPinned(packageName: String): Boolean =
        getPinnedPackages().contains(packageName)

    fun togglePinned(packageName: String): Boolean {
        val current = getPinnedPackages().toMutableList()
        val nowPinned = if (current.contains(packageName)) {
            current.remove(packageName)
            false
        } else {
            current.add(0, packageName)
            true
        }
        prefs.edit().putString(KEY_PINNED, current.joinToString(SEP)).apply()
        return nowPinned
    }

    fun removePinned(packageName: String) {
        val current = getPinnedPackages().toMutableList()
        if (current.remove(packageName)) {
            prefs.edit().putString(KEY_PINNED, current.joinToString(SEP)).apply()
        }
    }

    fun getRecentPackages(): List<String> {
        val raw = prefs.getString(KEY_RECENT, "") ?: ""
        return raw.split(SEP).filter { it.isNotBlank() }
    }

    fun recordRecent(packageName: String) {
        val current = getRecentPackages().toMutableList()
        current.remove(packageName)
        current.add(0, packageName)
        val trimmed = current.take(MAX_RECENT)
        prefs.edit().putString(KEY_RECENT, trimmed.joinToString(SEP)).apply()
    }

    fun removeRecent(packageName: String) {
        val current = getRecentPackages().toMutableList()
        if (current.remove(packageName)) {
            prefs.edit().putString(KEY_RECENT, current.joinToString(SEP)).apply()
        }
    }

    fun clearRecent() {
        prefs.edit().putString(KEY_RECENT, "").apply()
    }

    companion object {
        private const val PREFS_NAME = "dream_tv_launcher_prefs"
        private const val KEY_THEME = "theme_mode"
        private const val KEY_WALLPAPER = "wallpaper_id"
        private const val KEY_LANG = "language"
        private const val KEY_PINNED = "pinned_packages_csv"
        private const val KEY_RECENT = "recent_packages_csv"
        private const val SEP = ","
        private const val MAX_RECENT = 14
    }
}
