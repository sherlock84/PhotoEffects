package io.github.sherlock84.photoeffects

import android.app.Activity
import android.app.Dialog
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class LaunchScreenModule(applicationContext: ReactApplicationContext?) :
    ReactContextBaseJavaModule(applicationContext) {
    override fun getName(): String {
        return MODULE_NAME
    }

    @ReactMethod
    fun hide() {
        val activity = currentActivity ?: return
        activity.runOnUiThread {
            if (dialog != null) {
                if (dialog!!.isShowing) dialog!!.dismiss()
                dialog = null
            }
        }
    }

    companion object {
        private const val MODULE_NAME = "LaunchScreen"
        private var dialog: Dialog? = null
        fun show(activity: Activity?, fullScreen: Boolean) {
            if (activity == null || activity.isDestroyed) return
            activity.runOnUiThread(Runnable {
                if (!activity.isFinishing) {
                    dialog = Dialog(
                        activity,
                        if (fullScreen) R.style.BasicLaunchScreen else R.style.FullScreenLaunchScreen
                    )
                    dialog!!.setContentView(R.layout.launch_screen)
                    dialog!!.setCancelable(false)
                    dialog!!.show()
                }
            })
        }
    }
}
