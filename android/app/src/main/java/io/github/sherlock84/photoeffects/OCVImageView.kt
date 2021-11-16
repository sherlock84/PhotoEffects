package io.github.sherlock84.photoeffects

import android.content.Context
import com.facebook.drawee.controller.AbstractDraweeControllerBuilder
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.views.image.GlobalImageLoadListener
import com.facebook.react.views.image.ReactImageView

class OCVImageView(
    context: Context?,
    draweeControllerBuilder: AbstractDraweeControllerBuilder<*, *, *, *>?,
    globalImageLoadListener: GlobalImageLoadListener?,
    callerContext: Any?
) : ReactImageView(context, draweeControllerBuilder, globalImageLoadListener, callerContext) {

    fun setEffects(effects: ReadableArray?) {
        // TODO: Implement effects
    }
}
