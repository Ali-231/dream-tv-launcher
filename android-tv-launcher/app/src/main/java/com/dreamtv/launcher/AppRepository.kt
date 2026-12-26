package com.dreamtv.launcher

import android.content.Context
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.content.pm.ResolveInfo
import android.provider.BaseColumns
import androidx.tvprovider.media.tv.TvContractCompat
import java.util.Locale

class AppRepository(
    private val context: Context,
    private val prefs: Prefs
) {

    @Suppress("DEPRECATION")
    fun loadInstalledApps(): List<LauncherApp> {
        val pm = context.packageManager
        val selfPkg = context.packageName
        val pinnedList = prefs.getPinnedPackages()
        val pinnedIndex = pinnedList.withIndex().associate { it.value to it.index }

        val discovered = LinkedHashMap<String, ResolveInfo>()

        val leanbackIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LEANBACK_LAUNCHER)
        }
        val launcherIntent = Intent(Intent.ACTION_MAIN).apply {
            addCategory(Intent.CATEGORY_LAUNCHER)
        }

        val leanbackResults = try {
            pm.queryIntentActivities(leanbackIntent, 0)
        } catch (_: Exception) {
            emptyList()
        }
        val launcherResults = try {
            pm.queryIntentActivities(launcherIntent, 0)
        } catch (_: Exception) {
            emptyList()
        }

        // Prefer Leanback entry when an app provides both
        for (info in leanbackResults) {
            val pkg = info.activityInfo?.packageName ?: continue
            if (pkg != selfPkg && !discovered.containsKey(pkg)) {
                discovered[pkg] = info
            }
        }
        for (info in launcherResults) {
            val pkg = info.activityInfo?.packageName ?: continue
            if (pkg != selfPkg && !discovered.containsKey(pkg)) {
                discovered[pkg] = info
            }
        }

        val apps = discovered.values.mapNotNull { info ->
            try {
                val pkg = info.activityInfo.packageName
                val appInfo = info.activityInfo.applicationInfo
                val label = info.loadLabel(pm)?.toString()?.trim().takeUnless { it.isNullOrEmpty() } ?: pkg
                val banner = try {
                    info.activityInfo.loadBanner(pm) ?: pm.getApplicationBanner(pkg)
                } catch (_: Exception) {
                    null
                }
                val icon = try {
                    info.loadIcon(pm)
                } catch (_: Exception) {
                    pm.defaultActivityIcon
                }
                val isSystem = (appInfo.flags and ApplicationInfo.FLAG_SYSTEM) != 0 &&
                    (appInfo.flags and ApplicationInfo.FLAG_UPDATED_SYSTEM_APP) == 0

                LauncherApp(
                    packageName = pkg,
                    label = label,
                    banner = banner,
                    icon = icon,
                    isPinned = pinnedIndex.containsKey(pkg),
                    isSystem = isSystem
                )
            } catch (_: Exception) {
                null
            }
        }

        return apps.sortedWith(
            compareBy<LauncherApp>(
                { if (it.isPinned) 0 else 1 },
                { pinnedIndex[it.packageName] ?: Int.MAX_VALUE },
                { it.label.lowercase(Locale.ROOT) }
            )
        )
    }

    fun getLaunchIntent(packageName: String): Intent? {
        val pm = context.packageManager
        val intent = pm.getLeanbackLaunchIntentForPackage(packageName)
            ?: pm.getLaunchIntentForPackage(packageName)
        return intent?.apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_RESET_TASK_IF_NEEDED)
        }
    }

    fun loadWatchNextItems(): List<WatchNextItem> {
        val items = mutableListOf<WatchNextItem>()
        val projection = arrayOf(
            BaseColumns._ID,
            COL_TITLE,
            COL_PACKAGE_NAME,
            COL_POSTER_ART_URI,
            COL_INTENT_URI,
            COL_LAST_PLAYBACK_POSITION_MILLIS,
            COL_DURATION_MILLIS
        )

        try {
            val cursor = context.contentResolver.query(
                TvContractCompat.WatchNextPrograms.CONTENT_URI,
                projection,
                null,
                null,
                null
            )
            cursor?.use { c ->
                val idIdx = c.getColumnIndex(BaseColumns._ID)
                val titleIdx = c.getColumnIndex(COL_TITLE)
                val pkgIdx = c.getColumnIndex(COL_PACKAGE_NAME)
                val posterIdx = c.getColumnIndex(COL_POSTER_ART_URI)
                val intentIdx = c.getColumnIndex(COL_INTENT_URI)
                val posIdx = c.getColumnIndex(COL_LAST_PLAYBACK_POSITION_MILLIS)
                val durIdx = c.getColumnIndex(COL_DURATION_MILLIS)

                var count = 0
                while (c.moveToNext() && count < 12) {
                    val title = if (titleIdx >= 0) c.getString(titleIdx) else null
                    if (title.isNullOrBlank()) continue
                    val pos = if (posIdx >= 0) c.getLong(posIdx) else 0L
                    val dur = if (durIdx >= 0) c.getLong(durIdx) else 0L
                    val pct = if (dur > 0L) ((pos * 100L) / dur).toInt().coerceIn(5, 100) else 35
                    items.add(
                        WatchNextItem(
                            id = if (idIdx >= 0) c.getLong(idIdx) else count.toLong(),
                            title = title,
                            packageName = if (pkgIdx >= 0) (c.getString(pkgIdx) ?: "") else "",
                            posterUri = if (posterIdx >= 0) c.getString(posterIdx) else null,
                            intentUri = if (intentIdx >= 0) c.getString(intentIdx) else null,
                            progressPercent = pct
                        )
                    )
                    count++
                }
            }
        } catch (_: SecurityException) {
            return emptyList()
        } catch (_: Exception) {
            return emptyList()
        }
        return items
    }

    companion object {
        private const val COL_TITLE = "title"
        private const val COL_PACKAGE_NAME = "package_name"
        private const val COL_POSTER_ART_URI = "poster_art_uri"
        private const val COL_INTENT_URI = "intent_uri"
        private const val COL_LAST_PLAYBACK_POSITION_MILLIS = "last_playback_position_millis"
        private const val COL_DURATION_MILLIS = "duration_millis"
    }
}
