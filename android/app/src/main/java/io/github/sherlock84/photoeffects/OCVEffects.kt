package io.github.sherlock84.photoeffects

import com.facebook.react.bridge.ReadableMap
import kotlinx.coroutines.isActive
import org.opencv.core.Core
import org.opencv.core.Core.BORDER_DEFAULT
import org.opencv.core.Mat
import org.opencv.core.Point
import org.opencv.core.Size
import org.opencv.imgproc.Imgproc
import org.opencv.imgproc.Imgproc.MORPH_CROSS
import kotlin.coroutines.coroutineContext

class OCVEffects {
    companion object {
        @JvmStatic
        suspend fun bilateralFilter(mat: Mat): Mat {
            return bilateralFilter(mat, null)
        }

        @JvmStatic
        suspend fun bilateralFilter(mat: Mat, options: ReadableMap?): Mat {
            var src = mat
            if (src.channels() > 3) {
                Imgproc.cvtColor(src, src, Imgproc.COLOR_BGRA2BGR)
            }

            val d = options?.let { if (it.hasKey("d")) it.getInt("d") else null } ?: 5
            val sigmaColor = options?.let { if (it.hasKey("sigmaColor")) it.getDouble("sigmaColor") else null } ?: 160.0
            val sigmaSpace = options?.let { if (it.hasKey("sigmaSpace")) it.getDouble("sigmaSpace") else null } ?: 160.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            var dst = Mat(src.rows(), src.cols(), src.type())
            for (counter in 0 until iterations) {
                if (!coroutineContext.isActive) break
                Imgproc.bilateralFilter(src, dst, d, sigmaColor, sigmaSpace, borderType);
                src = dst.also { dst = src }
            }

            return mat
        }

        @JvmStatic
        suspend fun blur(mat: Mat): Mat {
            return blur(mat, null)
        }

        @JvmStatic
        suspend fun blur(mat: Mat, options: ReadableMap?): Mat {
            val anchorPointX = options?.let { if (it.hasKey("anchorPointX")) it.getDouble("anchorPointX") else null } ?: -1.0
            val anchorPointY = options?.let { if (it.hasKey("anchorPointY")) it.getDouble("anchorPointY") else null } ?: -1.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations) {
                if (!coroutineContext.isActive) break
                Imgproc.blur(mat, mat, Size(ksizeWidth, ksizeHeight), Point(anchorPointX, anchorPointY), borderType);
            }

            return mat
        }

        @JvmStatic
        suspend fun boxFilter(mat: Mat): Mat {
            return boxFilter(mat, null);
        }

        @JvmStatic
        suspend fun boxFilter(mat: Mat, options: ReadableMap?): Mat {
            val anchorPointX = options?.let { if (it.hasKey("anchorPointX")) it.getDouble("anchorPointX") else null } ?: -1.0
            val anchorPointY = options?.let { if (it.hasKey("anchorPointY")) it.getDouble("anchorPointY") else null } ?: -1.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val normalize = options?.let { if (it.hasKey("normalize")) it.getBoolean("normalize") else null } ?: true
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations) {
                if (!coroutineContext.isActive) break
                Imgproc.boxFilter(mat, mat, -1, Size(ksizeWidth, ksizeHeight), Point(anchorPointX, anchorPointY), normalize, borderType);
            }

            return mat
        }

        @JvmStatic
        suspend fun dilate(mat: Mat): Mat {
            return dilate(mat, null);
        }

        @JvmStatic
        suspend fun dilate(mat: Mat, options: ReadableMap?): Mat {
            val kshape = options?.let { if (it.hasKey("kshape")) it.getInt("kshape") else null } ?: MORPH_CROSS
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val anchorPointX = options?.let { if (it.hasKey("anchorPointX")) it.getDouble("anchorPointX") else null } ?: -1.0
            val anchorPointY = options?.let { if (it.hasKey("anchorPointY")) it.getDouble("anchorPointY") else null } ?: -1.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            val ksize = Size(ksizeWidth, ksizeHeight)
            val anchor = Point(anchorPointX, anchorPointY)
            val kernel = Imgproc.getStructuringElement(kshape, ksize, anchor);

            Imgproc.dilate(mat, mat, kernel, anchor, iterations, borderType);

            return mat;
        }

        @JvmStatic
        suspend fun flip(mat: Mat): Mat {
            return flip(mat, null)
        }

        @JvmStatic
        suspend fun flip(mat: Mat, options: ReadableMap?): Mat {
            val flipCode = options?.let { if (it.hasKey("flipCode")) it.getInt("flipCode") else null } ?: -1
            Core.flip(mat, mat, flipCode)
            return mat
        }

        @JvmStatic
        suspend fun GaussianBlur(mat: Mat): Mat {
            return GaussianBlur(mat, null)
        }

        @JvmStatic
        suspend fun GaussianBlur(mat: Mat, options: ReadableMap?): Mat {
            val ksizeWidth = options?.let { if (it.hasKey("ksizeWidth")) it.getDouble("ksizeWidth") else null } ?: 3.0
            val ksizeHeight = options?.let { if (it.hasKey("ksizeHeight")) it.getDouble("ksizeHeight") else null } ?: 3.0
            val sigmaX = options?.let { if (it.hasKey("sigmaX")) it.getDouble("sigmaX") else null } ?: 0.0
            val sigmaY = options?.let { if (it.hasKey("sigmaY")) it.getDouble("sigmaY") else null } ?: 0.0
            val borderType = options?.let { if (it.hasKey("borderType")) it.getInt("borderType") else null } ?: BORDER_DEFAULT
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations)
            {
                if (!coroutineContext.isActive) break
                Imgproc.GaussianBlur(mat, mat, Size(ksizeWidth, ksizeHeight), sigmaX, sigmaY, borderType)
            }

            return mat
        }

        @JvmStatic
        suspend fun grayscale(mat: Mat): Mat {
            return grayscale(mat, null)
        }

        @JvmStatic
        suspend fun grayscale(mat: Mat, options: ReadableMap?): Mat {
            Imgproc.cvtColor(mat, mat, Imgproc.COLOR_BGR2GRAY)
            Imgproc.cvtColor(mat, mat, Imgproc.COLOR_GRAY2BGR)
            return mat
        }

        @JvmStatic
        suspend fun medianBlur(mat: Mat): Mat {
            return medianBlur(mat, null)
        }

        @JvmStatic
        suspend fun medianBlur(mat: Mat, options: ReadableMap?): Mat {
            val ksize = options?.let { if (it.hasKey("ksize")) it.getInt("ksize") else null } ?: 3
            val iterations = options?.let { if (it.hasKey("iterations")) it.getInt("iterations") else null } ?: 1

            for (counter in 0 until iterations)
            {
                if (!coroutineContext.isActive) break
                Imgproc.medianBlur(mat, mat, ksize)
            }

            return mat
        }
    }
}
