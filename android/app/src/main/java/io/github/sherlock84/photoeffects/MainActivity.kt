package io.github.sherlock84.photoeffects

import android.os.Bundle
import com.facebook.react.ReactActivity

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
}
