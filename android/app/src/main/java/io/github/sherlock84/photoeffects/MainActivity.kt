package io.github.sherlock84.photoeffects

import android.os.Bundle
import android.util.Log
import com.facebook.react.ReactActivity
import org.opencv.android.OpenCVLoader

class MainActivity : ReactActivity() {
    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    override fun getMainComponentName(): String {
        return "PhotoEffects"
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        LaunchScreenModule.show(this, true)

        // To avoid crashes when using react-native-screens package.
        super.onCreate(null)
    }

    companion object {
        const val TAG = "MainActivity"

        init {
            if (!OpenCVLoader.initDebug()) {
                Log.d(TAG, "Failed to initialize OpenCV.")
            }
        }
    }
}
