package io.github.sherlock84.photoeffects

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.common.MapBuilder
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import com.facebook.react.views.image.ReactImageManager
import com.facebook.react.views.image.ReactImageView

@ReactModule(name = "OCVImageView")
class OCVImageManager(private val callerContext: ReactApplicationContext) : ReactImageManager() {

    /** @inheritDoc */
    override fun getName(): String {
        return "OCVImageView"
    }

    /** @inheritDoc */
    override fun createViewInstance(context: ThemedReactContext): ReactImageView =
        OCVImageView(context, draweeControllerBuilder, null, callerContext)

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<Any?, Any?> {
        val directEvents = super.getExportedCustomDirectEventTypeConstants() as MutableMap<Any?, Any?>
        directEvents["onPostProcessEnd"] = MapBuilder.of("registrationName", "onPostProcessEnd")
        directEvents["onPostProcessStart"] = MapBuilder.of("registrationName", "onPostProcessStart")
        return directEvents
    }

    @ReactProp(name = "source")
    override fun setSource(view: ReactImageView, sources: ReadableArray?) {
        super.setSource(view, sources)
    }

    @ReactProp(name = "effects")
    fun setEffects(view: OCVImageView, effects: ReadableArray?) {
        view.setEffects(effects)
    }

    @ReactProp(name = "showOriginalImage")
    fun setShowOriginalImage(view: OCVImageView, showOriginalImage: Boolean) {
        view.showOriginalImage = showOriginalImage
    }
}
