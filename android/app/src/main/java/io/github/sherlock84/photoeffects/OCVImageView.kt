package io.github.sherlock84.photoeffects

import android.annotation.SuppressLint
import android.content.Context
import com.facebook.common.internal.ImmutableList
import com.facebook.drawee.backends.pipeline.PipelineDraweeController
import com.facebook.drawee.controller.AbstractDraweeControllerBuilder
import com.facebook.drawee.interfaces.DraweeController
import com.facebook.imagepipeline.core.ImagePipelineFactory
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.views.image.GlobalImageLoadListener
import com.facebook.react.views.image.ReactImageView
import io.reactivex.rxjava3.core.Observable
import io.reactivex.rxjava3.subjects.BehaviorSubject

@SuppressLint("ViewConstructor")
class OCVImageView(
    context: Context?,
    draweeControllerBuilder: AbstractDraweeControllerBuilder<*, *, *, *>?,
    globalImageLoadListener: GlobalImageLoadListener?,
    callerContext: Any?
) : ReactImageView(context, draweeControllerBuilder, globalImageLoadListener, callerContext) {
    private val mEffects = BehaviorSubject.create<ReadableArray?>()

    val effectsChange: Observable<ReadableArray?> = mEffects.hide()

    fun setEffects(effects: ReadableArray?) {
        if (effects != mEffects.value)
            mEffects.onNext(effects)
    }

    override fun setController(draweeController: DraweeController?) {
        val pipelineDraweeController = draweeController as? PipelineDraweeController
        pipelineDraweeController?.setCustomDrawableFactories(
            ImmutableList.copyOf(
                listOf(
                    OCVDrawableFactory(
                        this,
                        context.resources,
                        ImagePipelineFactory.getInstance().getAnimatedDrawableFactory(context)
                    )
                )
            )
        )

        super.setController(draweeController)
    }

    // </editor-fold>

    companion object {
        const val TAG = "OCVImageView"
    }
}
