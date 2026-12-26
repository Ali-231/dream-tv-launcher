package com.dreamtv.launcher

import android.app.Dialog
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.content.res.Configuration
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.Window
import android.view.WindowManager
import android.view.animation.PathInterpolator
import android.widget.ImageButton
import android.widget.ImageView
import android.widget.TextView
import android.widget.Toast
import androidx.appcompat.app.AppCompatActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.lifecycle.lifecycleScope
import androidx.recyclerview.widget.GridLayoutManager
import androidx.recyclerview.widget.LinearLayoutManager
import androidx.recyclerview.widget.RecyclerView
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import java.util.Locale

class MainActivity : AppCompatActivity() {

    private lateinit var prefs: Prefs
    private lateinit var repository: AppRepository

    private lateinit var rootContainer: View
    private lateinit var wallpaperImage: ImageView
    private lateinit var wallpaperScrim: View
    private lateinit var navHome: TextView
    private lateinit var navSettings: TextView
    private lateinit var navDebugging: TextView
    private lateinit var btnSwitcherTop: ImageButton
    private lateinit var continueWatchingSheet: View
    private lateinit var appsSheet: View
    private lateinit var watchNextRecycler: RecyclerView
    private lateinit var watchNextEmpty: TextView
    private lateinit var appsRecycler: RecyclerView

    private lateinit var appsAdapter: AppsAdapter
    private lateinit var watchNextAdapter: WatchNextAdapter

    private var cachedApps: List<LauncherApp> = emptyList()
    private var isShelfHidden = false
    private var shelfOffsetPx = 0f
    private var activeDialog: Dialog? = null

    private val glideInterpolator = PathInterpolator(0.22f, 1f, 0.36f, 1f)

    private val packageReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val pkg = intent?.data?.schemeSpecificPart
            if (intent?.action == Intent.ACTION_PACKAGE_REMOVED && pkg != null) {
                prefs.removePinned(pkg)
                prefs.removeRecent(pkg)
            }
            refreshAppsAsync()
        }
    }

    override fun attachBaseContext(newBase: Context) {
        val savedLang = Prefs(newBase).language
        val locale = Locale(savedLang)
        Locale.setDefault(locale)
        val config = Configuration(newBase.resources.configuration).apply {
            setLocale(locale)
            setLayoutDirection(locale)
        }
        val localized = newBase.createConfigurationContext(config)
        super.attachBaseContext(localized)
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        prefs = Prefs(this)
        repository = AppRepository(this, prefs)

        setContentView(R.layout.activity_main)
        enableImmersiveFullscreen()

        bindViews()
        setupAdapters()
        setupNavigation()
        applyTheme()
        applyWallpaper()

        continueWatchingSheet.addOnLayoutChangeListener { _, _, _, _, _, _, _, _, _ ->
            recomputeShelfOffset()
            applyShelfState(animated = false)
        }

        registerPackageChanges()
        refreshAppsAsync()
        refreshWatchNextAsync()

        // Default focus rests cleanly on Home / first Watch Next or first App
        navHome.post {
            navHome.requestFocus()
        }

        handleSwitcherIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        handleSwitcherIntent(intent)
    }

    override fun onResume() {
        super.onResume()
        enableImmersiveFullscreen()
        refreshAppsAsync()
        refreshWatchNextAsync()
    }

    override fun onDestroy() {
        activeDialog?.dismiss()
        activeDialog = null
        try {
            unregisterReceiver(packageReceiver)
        } catch (_: Exception) {
            // Safe ignore if already unregistered
        }
        super.onDestroy()
    }

    @Deprecated("Handled directly for Android TV Home launcher behavior")
    override fun onBackPressed() {
        // A Home launcher should never exit to a blank screen
        if (activeDialog?.isShowing == true) {
            activeDialog?.dismiss()
            return
        }
        if (isShelfHidden) {
            setShelfHidden(false)
            navHome.requestFocus()
        }
    }

    override fun dispatchKeyEvent(event: KeyEvent): Boolean {
        if (event.action == KeyEvent.ACTION_DOWN && activeDialog?.isShowing != true) {
            when (event.keyCode) {
                KeyEvent.KEYCODE_MENU,
                KeyEvent.KEYCODE_TAB,
                KeyEvent.KEYCODE_APP_SWITCH -> {
                    showAppSwitcherDialog()
                    return true
                }
                KeyEvent.KEYCODE_DPAD_UP -> {
                    if (isShelfHidden && appsRecycler.hasFocus()) {
                        val focused = appsRecycler.focusedChild
                        val pos = if (focused != null) appsRecycler.getChildAdapterPosition(focused) else -1
                        if (pos in 0 until GRID_COLUMNS) {
                            setShelfHidden(false)
                            if (watchNextAdapter.itemCount > 0) {
                                watchNextRecycler.post {
                                    watchNextRecycler.layoutManager?.findViewByPosition(0)?.requestFocus()
                                        ?: navHome.requestFocus()
                                }
                            } else {
                                navHome.requestFocus()
                            }
                            return true
                        }
                    }
                }
            }
        }
        return super.dispatchKeyEvent(event)
    }

    private fun handleSwitcherIntent(intent: Intent?) {
        if (intent?.getBooleanExtra(EXTRA_OPEN_SWITCHER, false) == true) {
            intent.removeExtra(EXTRA_OPEN_SWITCHER)
            rootContainer.post {
                showAppSwitcherDialog()
            }
        }
    }

    private fun enableImmersiveFullscreen() {
        WindowCompat.setDecorFitsSystemWindows(window, false)
        val controller = WindowInsetsControllerCompat(window, window.decorView)
        controller.hide(WindowInsetsCompat.Type.systemBars())
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
    }

    private fun bindViews() {
        rootContainer = findViewById(R.id.rootContainer)
        wallpaperImage = findViewById(R.id.wallpaperImage)
        wallpaperScrim = findViewById(R.id.wallpaperScrim)
        navHome = findViewById(R.id.navHome)
        navSettings = findViewById(R.id.navSettings)
        navDebugging = findViewById(R.id.navDebugging)
        btnSwitcherTop = findViewById(R.id.btnSwitcherTop)
        continueWatchingSheet = findViewById(R.id.continueWatchingSheet)
        appsSheet = findViewById(R.id.appsSheet)
        watchNextRecycler = findViewById(R.id.watchNextRecycler)
        watchNextEmpty = findViewById(R.id.watchNextEmpty)
        appsRecycler = findViewById(R.id.appsRecycler)
    }

    private fun setupAdapters() {
        watchNextAdapter = WatchNextAdapter(
            scope = lifecycleScope,
            onItemClick = { item -> openWatchNextItem(item) },
            onItemFocused = { setShelfHidden(false) }
        )
        watchNextRecycler.layoutManager =
            LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        watchNextRecycler.adapter = watchNextAdapter

        appsAdapter = AppsAdapter(
            onAppClick = { app -> launchApp(app) },
            onAppLongClick = { app -> showAppMenuDialog(app) },
            onAppFocused = {
                setShelfHidden(true)
            }
        )
        appsRecycler.layoutManager = GridLayoutManager(this, GRID_COLUMNS)
        appsRecycler.adapter = appsAdapter
        appsRecycler.setHasFixedSize(false)
        appsRecycler.itemAnimator = null
    }

    private fun setupNavigation() {
        val revealOnFocus = View.OnFocusChangeListener { _, hasFocus ->
            if (hasFocus) setShelfHidden(false)
        }
        navHome.onFocusChangeListener = revealOnFocus
        navSettings.onFocusChangeListener = revealOnFocus
        navDebugging.onFocusChangeListener = revealOnFocus
        btnSwitcherTop.onFocusChangeListener = revealOnFocus

        navHome.setOnClickListener {
            setShelfHidden(false)
            appsRecycler.smoothScrollToPosition(0)
        }
        navSettings.setOnClickListener {
            showSettingsDialog()
        }
        navDebugging.setOnClickListener {
            openDeveloperOptions()
        }
        btnSwitcherTop.setOnClickListener {
            showAppSwitcherDialog()
        }
    }

    private fun recomputeShelfOffset() {
        val gapPx = 12f * resources.displayMetrics.density
        val measured = continueWatchingSheet.height.toFloat()
        if (measured > 0f) {
            shelfOffsetPx = measured + gapPx
        }
    }

    private fun setShelfHidden(hidden: Boolean) {
        if (isShelfHidden == hidden) return
        isShelfHidden = hidden
        applyShelfState(animated = true)
    }

    private fun applyShelfState(animated: Boolean) {
        if (shelfOffsetPx <= 0f) {
            recomputeShelfOffset()
        }
        val targetShelfY = if (isShelfHidden) -dpToPx(24f) else 0f
        val targetShelfAlpha = if (isShelfHidden) 0f else 1f
        val targetAppsY = if (isShelfHidden) 0f else shelfOffsetPx

        // Update bottom padding compensation so expanding apps grid stays fully scrollable
        val appsBottomMargin = if (isShelfHidden) 0 else shelfOffsetPx.toInt()
        if (appsRecycler.paddingBottom != appsBottomMargin) {
            appsRecycler.setPadding(
                appsRecycler.paddingLeft,
                appsRecycler.paddingTop,
                appsRecycler.paddingRight,
                appsBottomMargin
            )
        }

        continueWatchingSheet.animate().cancel()
        appsSheet.animate().cancel()

        if (!isShelfHidden) {
            continueWatchingSheet.visibility = View.VISIBLE
        }

        if (!animated) {
            continueWatchingSheet.translationY = targetShelfY
            continueWatchingSheet.alpha = targetShelfAlpha
            continueWatchingSheet.visibility = if (isShelfHidden) View.INVISIBLE else View.VISIBLE
            continueWatchingSheet.importantForAccessibility =
                if (isShelfHidden) View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
                else View.IMPORTANT_FOR_ACCESSIBILITY_AUTO
            appsSheet.translationY = targetAppsY
            return
        }

        continueWatchingSheet.animate()
            .translationY(targetShelfY)
            .alpha(targetShelfAlpha)
            .setDuration(360L)
            .setInterpolator(glideInterpolator)
            .withEndAction {
                continueWatchingSheet.visibility = if (isShelfHidden) View.INVISIBLE else View.VISIBLE
                continueWatchingSheet.importantForAccessibility =
                    if (isShelfHidden) View.IMPORTANT_FOR_ACCESSIBILITY_NO_HIDE_DESCENDANTS
                    else View.IMPORTANT_FOR_ACCESSIBILITY_AUTO
            }
            .start()

        appsSheet.animate()
            .translationY(targetAppsY)
            .setDuration(380L)
            .setInterpolator(glideInterpolator)
            .start()
    }

    private fun applyTheme() {
        val (sheetDrawable, scrimColor) = when (prefs.themeMode) {
            ThemeMode.GLASS -> R.drawable.bg_glass_sheet to Color.parseColor("#38000000")
            ThemeMode.CINEMATIC -> R.drawable.bg_glass_sheet_dark to Color.parseColor("#7A05070B")
            ThemeMode.MINIMAL -> R.drawable.bg_glass_sheet_graphite to Color.parseColor("#5C0A0C10")
        }
        continueWatchingSheet.setBackgroundResource(sheetDrawable)
        appsSheet.setBackgroundResource(sheetDrawable)
        wallpaperScrim.setBackgroundColor(scrimColor)
    }

    private fun applyWallpaper() {
        val spec = Wallpapers.find(prefs.wallpaperId)
        wallpaperImage.setImageResource(spec.drawableRes)
    }

    private fun registerPackageChanges() {
        val filter = IntentFilter().apply {
            addAction(Intent.ACTION_PACKAGE_ADDED)
            addAction(Intent.ACTION_PACKAGE_REMOVED)
            addAction(Intent.ACTION_PACKAGE_REPLACED)
            addDataScheme("package")
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            registerReceiver(packageReceiver, filter, Context.RECEIVER_EXPORTED)
        } else {
            @Suppress("UnspecifiedRegisterReceiverFlag")
            registerReceiver(packageReceiver, filter)
        }
    }

    private fun refreshAppsAsync() {
        lifecycleScope.launch {
            val apps = withContext(Dispatchers.IO) {
                repository.loadInstalledApps()
            }
            cachedApps = apps
            appsAdapter.submitList(apps)
        }
    }

    private fun refreshWatchNextAsync() {
        lifecycleScope.launch {
            val items = withContext(Dispatchers.IO) {
                repository.loadWatchNextItems()
            }
            watchNextAdapter.submitList(items)
            if (items.isEmpty()) {
                watchNextRecycler.visibility = View.GONE
                watchNextEmpty.visibility = View.VISIBLE
            } else {
                watchNextRecycler.visibility = View.VISIBLE
                watchNextEmpty.visibility = View.GONE
            }
        }
    }

    private fun launchApp(app: LauncherApp) {
        val intent = repository.getLaunchIntent(app.packageName)
        if (intent != null) {
            prefs.recordRecent(app.packageName)
            try {
                startActivity(intent)
            } catch (_: Exception) {
                Toast.makeText(this, app.label, Toast.LENGTH_SHORT).show()
            }
        } else {
            Toast.makeText(this, app.label, Toast.LENGTH_SHORT).show()
        }
    }

    private fun openWatchNextItem(item: WatchNextItem) {
        if (!item.intentUri.isNullOrBlank()) {
            try {
                val parsed = Intent.parseUri(item.intentUri, Intent.URI_INTENT_SCHEME).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
                if (item.packageName.isNotBlank()) prefs.recordRecent(item.packageName)
                startActivity(parsed)
                return
            } catch (_: Exception) {
                // Fall back to launching owning package below
            }
        }
        if (item.packageName.isNotBlank()) {
            repository.getLaunchIntent(item.packageName)?.let {
                prefs.recordRecent(item.packageName)
                try {
                    startActivity(it)
                } catch (_: Exception) {
                    Unit
                }
            }
        }
    }

    private fun createOverlayDialog(layoutRes: Int): Dialog {
        activeDialog?.dismiss()
        return Dialog(this, R.style.Theme_DreamTvOverlay).apply {
            requestWindowFeature(Window.FEATURE_NO_TITLE)
            setContentView(layoutRes)
            window?.apply {
                setBackgroundDrawable(ColorDrawable(Color.TRANSPARENT))
                setGravity(Gravity.CENTER)
                setLayout(
                    WindowManager.LayoutParams.WRAP_CONTENT,
                    WindowManager.LayoutParams.WRAP_CONTENT
                )
            }
            setCancelable(true)
            setCanceledOnTouchOutside(true)
            activeDialog = this
        }
    }

    private fun showAppMenuDialog(app: LauncherApp) {
        val dialog = createOverlayDialog(R.layout.dialog_app_menu)
        val nameView = dialog.findViewById<TextView>(R.id.menuAppName)
        val pkgView = dialog.findViewById<TextView>(R.id.menuPackage)
        val actionPin = dialog.findViewById<TextView>(R.id.actionPin)
        val actionInfo = dialog.findViewById<TextView>(R.id.actionInfo)
        val actionUninstall = dialog.findViewById<TextView>(R.id.actionUninstall)
        val actionCancel = dialog.findViewById<TextView>(R.id.actionCancel)

        nameView.text = app.label
        pkgView.text = app.packageName
        actionPin.setText(if (app.isPinned) R.string.unpin_from_top else R.string.pin_to_top)

        // System core apps cannot be uninstalled on Android TV without root
        actionUninstall.visibility = if (app.isSystem) View.GONE else View.VISIBLE

        actionPin.setOnClickListener {
            val nowPinned = prefs.togglePinned(app.packageName)
            Toast.makeText(
                this,
                if (nowPinned) R.string.pinned_msg else R.string.unpinned_msg,
                Toast.LENGTH_SHORT
            ).show()
            dialog.dismiss()
            refreshAppsAsync()
        }

        actionInfo.setOnClickListener {
            dialog.dismiss()
            openAppInfo(app.packageName)
        }

        actionUninstall.setOnClickListener {
            dialog.dismiss()
            uninstallApp(app.packageName)
        }

        actionCancel.setOnClickListener {
            dialog.dismiss()
        }

        dialog.show()
        actionPin.requestFocus()
    }

    private fun showSettingsDialog() {
        val dialog = createOverlayDialog(R.layout.dialog_settings)
        val rowWallpapers = dialog.findViewById<TextView>(R.id.rowWallpapers)
        val rowTheme = dialog.findViewById<TextView>(R.id.rowTheme)
        val rowLanguage = dialog.findViewById<TextView>(R.id.rowLanguage)
        val rowHomeHold = dialog.findViewById<TextView>(R.id.rowHomeHold)
        val rowSystemSettings = dialog.findViewById<TextView>(R.id.rowSystemSettings)
        val rowWirelessDebug = dialog.findViewById<TextView>(R.id.rowWirelessDebug)

        fun updateThemeLabel() {
            val modeName = when (prefs.themeMode) {
                ThemeMode.GLASS -> getString(R.string.theme_glass)
                ThemeMode.CINEMATIC -> getString(R.string.theme_cinematic)
                ThemeMode.MINIMAL -> getString(R.string.theme_minimal)
            }
            rowTheme.text = "${getString(R.string.setting_theme)}:  $modeName"
        }

        fun updateLangLabel() {
            val current = if (prefs.language == "ar") "العربية (RTL)" else "English (LTR)"
            rowLanguage.text = "${getString(R.string.setting_lang)}:  $current"
        }

        updateThemeLabel()
        updateLangLabel()

        rowWallpapers.setOnClickListener {
            dialog.dismiss()
            showWallpaperDialog()
        }

        rowTheme.setOnClickListener {
            val next = when (prefs.themeMode) {
                ThemeMode.GLASS -> ThemeMode.CINEMATIC
                ThemeMode.CINEMATIC -> ThemeMode.MINIMAL
                ThemeMode.MINIMAL -> ThemeMode.GLASS
            }
            prefs.themeMode = next
            applyTheme()
            updateThemeLabel()
        }

        rowLanguage.setOnClickListener {
            prefs.language = if (prefs.language == "ar") "en" else "ar"
            dialog.dismiss()
            recreate()
        }

        rowHomeHold.setOnClickListener {
            dialog.dismiss()
            openAccessibilitySettings()
        }

        rowSystemSettings.setOnClickListener {
            dialog.dismiss()
            openOriginalSystemSettings()
        }

        rowWirelessDebug.setOnClickListener {
            dialog.dismiss()
            openDeveloperOptions()
        }

        dialog.show()
        rowWallpapers.requestFocus()
    }

    private fun showWallpaperDialog() {
        val dialog = createOverlayDialog(R.layout.dialog_wallpapers)
        val recycler = dialog.findViewById<RecyclerView>(R.id.wallpaperRecycler)
        val isArabic = prefs.language == "ar"

        lateinit var adapter: WallpaperAdapter
        adapter = WallpaperAdapter(
            wallpapers = Wallpapers.ALL,
            activeId = prefs.wallpaperId,
            isArabic = isArabic,
            onSelect = { spec ->
                prefs.wallpaperId = spec.id
                applyWallpaper()
                adapter.setActiveId(spec.id)
            }
        )
        recycler.layoutManager = GridLayoutManager(this, GRID_COLUMNS)
        recycler.adapter = adapter
        dialog.show()
        recycler.post {
            recycler.layoutManager?.findViewByPosition(0)?.requestFocus()
        }
    }

    private fun showAppSwitcherDialog() {
        val dialog = createOverlayDialog(R.layout.dialog_app_switcher)
        val recycler = dialog.findViewById<RecyclerView>(R.id.switcherRecycler)
        val emptyView = dialog.findViewById<TextView>(R.id.switcherEmpty)
        val btnCloseAll = dialog.findViewById<TextView>(R.id.btnCloseAll)

        val recentPkgs = prefs.getRecentPackages()
        val appByPkg = cachedApps.associateBy { it.packageName }
        val recentApps = recentPkgs.mapNotNull { appByPkg[it] }.toMutableList()

        fun syncEmptyState(size: Int) {
            if (size == 0) {
                recycler.visibility = View.GONE
                emptyView.visibility = View.VISIBLE
            } else {
                recycler.visibility = View.VISIBLE
                emptyView.visibility = View.GONE
            }
        }

        lateinit var adapter: SwitcherAdapter
        adapter = SwitcherAdapter(
            items = recentApps,
            onSwitchClick = { app ->
                dialog.dismiss()
                launchApp(app)
            },
            onRemoveRecent = { app ->
                prefs.removeRecent(app.packageName)
                adapter.removeItem(app)
                syncEmptyState(adapter.itemCount)
                Toast.makeText(this, R.string.removed_recent, Toast.LENGTH_SHORT).show()
            }
        )

        recycler.layoutManager = LinearLayoutManager(this, LinearLayoutManager.HORIZONTAL, false)
        recycler.adapter = adapter
        syncEmptyState(recentApps.size)

        btnCloseAll.setOnClickListener {
            prefs.clearRecent()
            adapter.clearAll()
            syncEmptyState(0)
            Toast.makeText(this, R.string.cleared_recent, Toast.LENGTH_SHORT).show()
        }

        dialog.show()
        if (recentApps.isNotEmpty()) {
            recycler.post {
                recycler.layoutManager?.findViewByPosition(0)?.requestFocus()
            }
        } else {
            btnCloseAll.requestFocus()
        }
    }

    private fun openAppInfo(packageName: String) {
        try {
            startActivity(
                Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS).apply {
                    data = Uri.parse("package:$packageName")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
        } catch (_: Exception) {
            openOriginalSystemSettings()
        }
    }

    private fun uninstallApp(packageName: String) {
        try {
            startActivity(
                Intent(Intent.ACTION_DELETE).apply {
                    data = Uri.parse("package:$packageName")
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
        } catch (_: Exception) {
            openAppInfo(packageName)
        }
    }

    private fun openOriginalSystemSettings() {
        try {
            startActivity(
                Intent(Settings.ACTION_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
        } catch (_: Exception) {
            Unit
        }
    }

    private fun openDeveloperOptions() {
        try {
            startActivity(
                Intent(Settings.ACTION_APPLICATION_DEVELOPMENT_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
        } catch (_: Exception) {
            openOriginalSystemSettings()
        }
    }

    private fun openAccessibilitySettings() {
        try {
            startActivity(
                Intent(Settings.ACTION_ACCESSIBILITY_SETTINGS).apply {
                    addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                }
            )
        } catch (_: Exception) {
            openOriginalSystemSettings()
        }
    }

    private fun dpToPx(dp: Float): Float = dp * resources.displayMetrics.density

    companion object {
        const val EXTRA_OPEN_SWITCHER = "extra_open_switcher"
        private const val GRID_COLUMNS = 5
    }
}
