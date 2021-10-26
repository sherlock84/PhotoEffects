package io.github.sherlock84.photoeffects;

import android.app.Activity;
import android.app.Dialog;

import androidx.annotation.NonNull;

import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

public class LaunchScreenModule extends ReactContextBaseJavaModule {
    private static final String MODULE_NAME = "LaunchScreen";
    private static Dialog dialog;

    public LaunchScreenModule(ReactApplicationContext applicationContext) {
        super(applicationContext);
    }

    @NonNull
    @Override
    public String getName() {
        return MODULE_NAME;
    }

    @ReactMethod
    public void hide() {
        Activity activity = getCurrentActivity();
        if (activity == null) return;

        activity.runOnUiThread(() -> {
            if (dialog != null) {
                if (dialog.isShowing()) dialog.dismiss();
                dialog = null;
            }
        });
    }

    public static void show(final Activity activity, final boolean fullScreen) {
        if (activity == null || activity.isDestroyed()) return;
        activity.runOnUiThread(() -> {
            if (!activity.isFinishing()) {
                dialog = new Dialog(activity, fullScreen ? R.style.BasicLaunchScreen : R.style.FullScreenLaunchScreen);
                dialog.setContentView(R.layout.launch_screen);
                dialog.setCancelable(false);
                dialog.show();
            }
        });
    }
}
