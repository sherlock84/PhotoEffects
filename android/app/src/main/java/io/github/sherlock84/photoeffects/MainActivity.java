package io.github.sherlock84.photoeffects;

import android.os.Bundle;

import com.facebook.react.ReactActivity;

public class MainActivity extends ReactActivity {

    /**
     * Returns the name of the main component registered from JavaScript. This is used to schedule
     * rendering of the component.
     */
    @Override
    protected String getMainComponentName() {
        return "PhotoEffects";
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        LaunchScreenModule.show(this, true);

        // To avoid crashes when using react-native-screens package.
        super.onCreate(null);
    }
}
