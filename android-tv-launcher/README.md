# DREAM_TV Home (Native Android TV 14 Kotlin Launcher)

Complete Android Studio / Gradle project built for **DREAM_TV (RockChip rk3528, Android TV 14)** with zero root required and all original Android TV 14 system settings preserved untouched.

## Included Features
- **Liquid Glass / Obsidian / Graphite** finishes (Apple TV / tvOS aesthetic).
- **10 bundled 16:9 cinematic wallpapers** switchable from Settings (`5×2` gallery).
- **Auto-hiding Continue Watching frame** using GPU-only `translationY + alpha` (zero layout reflow) when navigating into the Apps grid.
- **Unlimited 5-column Apps grid** loading every real Leanback + sideloaded app via `PackageManager` with live install/uninstall updates.
- **Long-press OK context menu**: Pin to Top / Unpin, App Info, Delete / Uninstall, Cancel.
- **App Switcher** from top bar icon, `Menu` key, or optional **Hold Home (1s)** `AccessibilityService` (single tap still goes Home normally).
- **Bilingual Arabic (RTL) & English (LTR)** live switching.
- Direct links to untouched **Android TV Settings** and **Wireless Debugging / Developer Options**.

## Build & Install
1. Push the contents of `android-tv-launcher/` to a new GitHub repository (keeping `.github/workflows/build-apk.yml`).
2. Open the **Actions** tab and download the **`dream-tv-launcher-apk`** artifact containing **`dream-tv-launcher.apk`** (~3 min build).
3. Install on your TV via ADB:
   ```powershell
   adb -s 10.100.88.230:44503 install -r dream-tv-launcher.apk
   ```
4. Press **Home** on your remote and select **DREAM_TV Home → Always**.
