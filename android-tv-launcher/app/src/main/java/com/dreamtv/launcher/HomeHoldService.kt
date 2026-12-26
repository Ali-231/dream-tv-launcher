package com.dreamtv.launcher

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.os.Handler
import android.os.Looper
import android.view.KeyEvent
import android.view.accessibility.AccessibilityEvent

/**
 * Optional Accessibility Service so holding the physical remote's Home button
 * for 1 full second opens the DREAM_TV App Switcher over any running app,
 * while a normal single tap still returns Home immediately.
 */
class HomeHoldService : AccessibilityService() {

    private val handler = Handler(Looper.getMainLooper())
    private var isHomePressed = false
    private var longPressFired = false

    private val openSwitcherRunnable = Runnable {
        if (isHomePressed) {
            longPressFired = true
            val intent = Intent(this, MainActivity::class.java).apply {
                addFlags(
                    Intent.FLAG_ACTIVITY_NEW_TASK or
                        Intent.FLAG_ACTIVITY_SINGLE_TOP or
                        Intent.FLAG_ACTIVITY_REORDER_TO_FRONT
                )
                putExtra(MainActivity.EXTRA_OPEN_SWITCHER, true)
            }
            startActivity(intent)
        }
    }

    override fun onKeyEvent(event: KeyEvent): Boolean {
        if (event.keyCode != KeyEvent.KEYCODE_HOME) {
            return super.onKeyEvent(event)
        }

        when (event.action) {
            KeyEvent.ACTION_DOWN -> {
                if (!isHomePressed) {
                    isHomePressed = true
                    longPressFired = false
                    handler.removeCallbacks(openSwitcherRunnable)
                    handler.postDelayed(openSwitcherRunnable, HOLD_DURATION_MS)
                }
                return true
            }

            KeyEvent.ACTION_UP -> {
                handler.removeCallbacks(openSwitcherRunnable)
                val fired = longPressFired
                isHomePressed = false
                longPressFired = false
                if (!fired) {
                    performGlobalAction(GLOBAL_ACTION_HOME)
                }
                return true
            }
        }
        return super.onKeyEvent(event)
    }

    override fun onAccessibilityEvent(event: AccessibilityEvent?) = Unit

    override fun onInterrupt() {
        handler.removeCallbacks(openSwitcherRunnable)
        isHomePressed = false
        longPressFired = false
    }

    override fun onDestroy() {
        handler.removeCallbacks(openSwitcherRunnable)
        super.onDestroy()
    }

    companion object {
        const val HOLD_DURATION_MS = 1000L
    }
}
