package io.github.sherlock84.photoeffects

import com.facebook.react.bridge.ReadableMap
import kotlinx.coroutines.currentCoroutineContext
import kotlinx.coroutines.isActive
import org.opencv.core.Core
import org.opencv.core.Core.BORDER_DEFAULT
import org.opencv.core.Mat
import org.opencv.core.Point
import org.opencv.core.Size
import org.opencv.imgproc.Imgproc

class OCVEffects {
    companion object {
        @JvmStatic
        suspend fun blur(mat: Mat) {
            blur(mat, null)
        }

        @JvmStatic
        suspend fun blur(mat: Mat, options: ReadableMap?) {
            val anchorPointX = options?.let { if (it.hasKey("anchorPointX")) it.getDouble("anchorPointX") else null } ?: -1.0
            val anchorPointY = options?.let { if (it.hasKey("anchorPointY")) it.getDouble("anchorPointY") else null } ?: -1.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations) {
                Imgproc.blur(mat, mat, Size(ksizeWidth, ksizeHeight), Point(anchorPointX, anchorPointY), borderType);
            }
        }

        @JvmStatic
        suspend fun flip(mat: Mat) {
            flip(mat, null)
        }

        @JvmStatic
        suspend fun flip(mat: Mat, options: ReadableMap?) {
            val flipCode = options?.let { if (it.hasKey("flilpCode")) it.getInt("flipCode") else null } ?: -1
            Core.flip(mat, mat, flipCode)
        }

        @JvmStatic
        suspend fun GaussianBlur(mat: Mat) {
            GaussianBlur(mat, null)
        }

        @JvmStatic
        suspend fun GaussianBlur(mat: Mat, options: ReadableMap?) {
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val sigmaX = options?.let { if (it.hasKey("sigmaX")) it.getDouble("sigmaX") else null } ?: 0.0
            val sigmaY = options?.let { if (it.hasKey("sigmaY")) it.getDouble("sigmaY") else null } ?: 0.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations)
            {
                if (!currentCoroutineContext().isActive) break
                Imgproc.GaussianBlur(mat, mat, Size(ksizeWidth, ksizeHeight), sigmaX, sigmaY, borderType)
            }
        }

        @JvmStatic
        suspend fun grayscale(mat: Mat) {
            grayscale(mat, null)
        }

        @JvmStatic
        suspend fun grayscale(mat: Mat, options: ReadableMap?) {
            Imgproc.cvtColor(mat, mat, Imgproc.COLOR_BGR2GRAY)
            Imgproc.cvtColor(mat, mat, Imgproc.COLOR_GRAY2BGR)
        }

        @JvmStatic
        suspend fun medianBlur(mat: Mat) {
            medianBlur(mat, null)
        }

        @JvmStatic
        suspend fun medianBlur(mat: Mat, options: ReadableMap?) {
            val ksize = options?.let { if (it.hasKey("ksize")) it.getInt("ksize") else null } ?: 3
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations)
            {
                if (!currentCoroutineContext().isActive) break
                Imgproc.medianBlur(mat, mat, ksize)
            }
        }
    }
}
