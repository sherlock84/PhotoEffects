package io.github.sherlock84.photoeffects

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule

class OCVImageViewManager(reactContext: ReactApplicationContext?) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return MODULE_NAME
    }

    override fun getConstants(): MutableMap<String, Any> {
        return mutableMapOf(
            "BorderTypes" to mapOf(
                "BORDER_CONSTANT" to 0, /* BORDER_CONSTANT */
                "BORDER_DEFAULT" to 4, /* BORDER_DEFAULT */
                "BORDER_ISOLATED" to 16, /* BORDER_ISOLATED */
                "BORDER_REFLECT" to 2, /* BORDER_REFLECT */
                "BORDER_REFLECT101" to 4, /* BORDER_REFLECT101 */
                "BORDER_REFLECT_101" to 4, /* BORDER_REFLECT_101 */
                "BORDER_REPLICATE" to 1, /* BORDER_REPLICATE */
                "BORDER_WRAP" to 3, /* BORDER_WRAP */
                "BORDER_TRANSPARENT" to 5, /*BORDER_TRANSPARENT */
            )
        )
    }

    companion object {
        const val MODULE_NAME = "OCVImageViewManager"
    }
}
