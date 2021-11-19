package io.github.sherlock84.photoeffects

import android.content.res.ColorStateList
import android.content.res.Resources
import android.graphics.*
import android.graphics.drawable.Drawable
import android.os.Build
import android.util.Log
import androidx.annotation.RequiresApi
import com.facebook.drawee.backends.pipeline.DefaultDrawableFactory
import com.facebook.imagepipeline.drawable.DrawableFactory
import com.facebook.imagepipeline.image.CloseableImage
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.ReadableType
import io.reactivex.rxjava3.functions.Consumer
import kotlinx.coroutines.*
import org.opencv.android.Utils
import org.opencv.core.CvType
import org.opencv.core.Mat
import kotlin.reflect.full.callSuspend
import kotlin.reflect.full.functions

class OCVDrawableFactory(
    private val view: OCVImageView,
    resources: Resources,
    animatedDrawableFactory: DrawableFactory?
) :
    DefaultDrawableFactory(resources, animatedDrawableFactory), DrawableFactory {

    override fun createDrawable(closeableImage: CloseableImage): Drawable? {
        return super.createDrawable(closeableImage)?.let { OCVDrawable(it, view) }
    }

    private class OCVDrawable(private val inner: Drawable, private val view: OCVImageView) :
        Drawable(), Consumer<ReadableArray?> {

        @OptIn(ObsoleteCoroutinesApi::class)
        private val mSingleThreadContext = newSingleThreadContext("OCVDrawable")
        private var mOffscreenBitmap: Bitmap? = null
        private var mOffscreenCanvas: Canvas? = null
        private var mEffects: ReadableArray? = null
        private var mEffectsJob: Job? = null

        init {
            view.effectsChange.subscribe(this, object : Consumer<Throwable> {
                override fun accept(throwable: Throwable) {
                    Log.e(TAG, "An error has occurred while applying effects. ", throwable)
                }
            })
        }

        override fun applyTheme(theme: Resources.Theme) {
            inner.applyTheme(theme)
        }

        override fun canApplyTheme() = inner.canApplyTheme()

        override fun clearColorFilter() {
            inner.clearColorFilter()
        }

        override fun draw(canvas: Canvas): Unit = runBlocking {
            withContext(mSingleThreadContext) {
                val hasEffects = mEffects?.let { it.size() > 0 } ?: false
                if (!hasEffects && view.showOriginalImage) {
                    inner.draw(canvas)
                } else {
                    mOffscreenBitmap?.let { canvas.drawBitmap(it, 0.0f, 0.0f, null) }
                }
            }
        }

        override fun getAlpha(): Int = inner.alpha
        override fun getChangingConfigurations(): Int = inner.changingConfigurations
        override fun getColorFilter(): ColorFilter? = inner.colorFilter
        override fun getOpacity(): Int = inner.opacity

        @RequiresApi(Build.VERSION_CODES.Q)
        override fun getOpticalInsets(): Insets = inner.opticalInsets

        @RequiresApi(Build.VERSION_CODES.M)
        override fun getHotspotBounds(outRect: Rect) = inner.getHotspotBounds(outRect)

        override fun getIntrinsicHeight(): Int = inner.intrinsicHeight
        override fun getIntrinsicWidth(): Int = inner.intrinsicWidth

        @RequiresApi(Build.VERSION_CODES.M)
        override fun getLayoutDirection(): Int = inner.layoutDirection

        override fun getMinimumHeight(): Int = inner.minimumHeight
        override fun getMinimumWidth(): Int = inner.minimumWidth
        override fun getOutline(outline: Outline) = inner.getOutline(outline)
        override fun getPadding(padding: Rect): Boolean = inner.getPadding(padding)
        override fun getState(): IntArray = inner.state
        override fun getTransparentRegion(): Region? = inner.transparentRegion
        override fun isAutoMirrored(): Boolean = inner.isAutoMirrored

        override fun setAlpha(alpha: Int): Unit = runBlocking {
            inner.alpha = alpha
        }

        override fun setAutoMirrored(mirrored: Boolean) {
            inner.isAutoMirrored = mirrored
        }

        override fun setBounds(bounds: Rect) {
            invalidateOffscreen(bounds)
            super.setBounds(bounds)
        }

        override fun setChangingConfigurations(configs: Int) {
            inner.changingConfigurations = configs
        }

        override fun setColorFilter(colorFilter: ColorFilter?) {
            inner.colorFilter = colorFilter
        }

        override fun setFilterBitmap(filter: Boolean) {
            inner.isFilterBitmap = filter
        }

        override fun setHotspot(x: Float, y: Float) = inner.setHotspot(x, y)
        override fun setHotspotBounds(left: Int, top: Int, right: Int, bottom: Int) =
            inner.setHotspotBounds(left, top, right, bottom)

        override fun setState(stateSet: IntArray): Boolean = inner.setState(stateSet)

        override fun setTint(tintColor: Int) {
            inner.setTint(tintColor)
        }

        override fun setTintList(tint: ColorStateList?) {
            inner.setTintList(tint)
        }

        override fun setTintMode(tintMode: PorterDuff.Mode?) {
            inner.setTintMode(tintMode)
        }

        override fun setVisible(visible: Boolean, restart: Boolean): Boolean =
            inner.setVisible(visible, restart)

        @RequiresApi(Build.VERSION_CODES.Q)
        override fun setTintBlendMode(blendMode: BlendMode?) {
            inner.setTintBlendMode(blendMode)
        }

        override fun accept(effects: ReadableArray?) {
            if (effects != mEffects) {
                mEffects = effects
                doApplyEffects()
            }
        }

        private fun invalidateOffscreen(bounds: Rect) = runBlocking {
            inner.bounds = bounds

            withContext(mSingleThreadContext) {
                mOffscreenCanvas?.setBitmap(null)
                mOffscreenBitmap?.recycle()

                mOffscreenBitmap =
                    Bitmap.createBitmap(bounds.width(), bounds.height(), Bitmap.Config.ARGB_8888)
                        .also { mOffscreenCanvas = Canvas(it) }
            }

            doApplyEffects()
        }

        private fun doApplyEffects() {
            Log.d(TAG, "[${Thread.currentThread().id}] doApplyEffects() called.")
            val oldEffectsJob = mEffectsJob
            with(CoroutineScope(Dispatchers.Default)) {
                mEffectsJob = launch {
                    oldEffectsJob?.cancelAndJoin()
                    applyEffects()
                }
            }
        }

        private suspend fun applyEffects() {
            view.onPostProcessStart()

            withContext(mSingleThreadContext) {
                mOffscreenBitmap?.let { bitmap ->
                    mOffscreenCanvas?.let { canvas -> inner.draw(canvas) }
                    mEffects?.let { effects ->
                        if (!currentCoroutineContext().isActive) return@withContext

                        val mat = Mat(bitmap.height, bitmap.width, CvType.CV_8UC4)
                        Utils.bitmapToMat(bitmap, mat)

                        for (index in 0 until effects.size()) {
                            if (!currentCoroutineContext().isActive) return@withContext

                            var maybeEffectName: String?
                            var maybeOptions: ReadableMap? = null
                            when (effects.getType(index)) {
                                ReadableType.String -> {
                                    maybeEffectName = effects.getString(index)
                                }
                                ReadableType.Map -> {
                                    val info = effects.getMap(index)
                                    maybeEffectName = info.getString("name")
                                    maybeOptions = info.getMap("options")
                                }
                                else -> continue
                            }
                            maybeEffectName?.let { effectName ->
                                maybeOptions?.let { options ->
                                    val method = OCVEffects.Companion::class.functions.first {
                                        it.name == effectName && it.parameters.size == 3
                                    }

                                    with(method) {
                                        if (isSuspend) {
                                            callSuspend(OCVEffects.Companion, mat, options)
                                        } else {
                                            call(OCVEffects.Companion, mat, options)
                                        }
                                    }

                                    options
                                } ?: let {
                                    val method = OCVEffects.Companion::class.functions.first {
                                        it.name == effectName && it.parameters.size == 2
                                    }

                                    with(method) {
                                        if (isSuspend) {
                                            callSuspend(OCVEffects.Companion, mat)
                                        } else {
                                            call(OCVEffects.Companion, mat)
                                        }
                                    }
                                }
                            } ?: continue
                        }

                        if (!currentCoroutineContext().isActive) return@withContext
                        Utils.matToBitmap(mat, bitmap)
                    }
                }
            }

            withContext(Dispatchers.Main) {
                if (currentCoroutineContext().isActive) {
                    invalidateSelf()
                }
            }

            view.onPostProcessEnd()
        }

        companion object {
            const val TAG = "OCVDrawable"
        }
    }
}
