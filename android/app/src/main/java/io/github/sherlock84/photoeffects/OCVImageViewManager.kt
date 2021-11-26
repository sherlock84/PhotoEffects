package io.github.sherlock84.photoeffects

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import org.opencv.core.Core.*
import org.opencv.imgproc.Imgproc.*

class OCVImageViewManager(reactContext: ReactApplicationContext?) :
    ReactContextBaseJavaModule(reactContext) {

    override fun getName(): String {
        return MODULE_NAME
    }

    override fun getConstants(): MutableMap<String, Any> {
        return mutableMapOf(
            "BorderTypes" to mapOf(
                "BORDER_CONSTANT" to BORDER_CONSTANT,
                "BORDER_DEFAULT" to BORDER_DEFAULT,
                "BORDER_ISOLATED" to BORDER_ISOLATED,
                "BORDER_REFLECT" to BORDER_REFLECT,
                "BORDER_REFLECT101" to BORDER_REFLECT101,
                "BORDER_REFLECT_101" to BORDER_REFLECT_101,
                "BORDER_REPLICATE" to BORDER_REPLICATE,
                "BORDER_WRAP" to BORDER_WRAP,
                "BORDER_TRANSPARENT" to BORDER_TRANSPARENT,
            ),
            "MorphShapes" to mapOf(
                "MORPH_CROSS" to MORPH_CROSS,
                "MORPH_ELLIPSE" to MORPH_ELLIPSE,
                "MORPH_RECT" to MORPH_RECT,
            )
        )
    }

    companion object {
        const val MODULE_NAME = "OCVImageViewManager"
    }
}
