#import <opencv2/opencv.hpp>
#import <opencv2/Core.h>
#import <opencv2/Imgcodecs.h>
#import <opencv2/Imgproc.h>
#import <opencv2/Mat.h>
#import <opencv2/Mat+Converters.h>
#import <opencv2/Point2i.h>
#import <opencv2/Size2i.h>

#import "OCVImageView.h"
#import <CoreGraphics/CoreGraphics.h>
#import <React/RCTBridge.h>
#import <React/RCTImageView.h>
#import <React/UIView+React.h>
#import <UIKit/UIKit.h>

@interface RCTImageView (React)
- (void)setImage:(UIImage *)image;
- (void)updateWithImage:(UIImage *)image;
@end

@interface UIImage (Normalization)
- (UIImage *)normalizedImage;
@end

@implementation UIImage (Normalization)
- (UIImage *)normalizedImage
{
    if (self.imageOrientation == UIImageOrientationUp) return self;

    BOOL isOpaque = CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(self.CGImage)) <= 3;
    UIGraphicsBeginImageContextWithOptions(self.size, isOpaque, self.scale);
    [self drawInRect:CGRectMake(0, 0, self.size.width, self.size.height)];
    UIImage *normalizedImage = UIGraphicsGetImageFromCurrentImageContext();
    UIGraphicsEndImageContext();
    return normalizedImage;
}
@end

@interface OCVImageView ()

@property (nonatomic, copy) RCTDirectEventBlock onPostProcessEnd;
@property (nonatomic, copy) RCTDirectEventBlock onPostProcessStart;

@end

@implementation OCVImageView
{
    UIImage *_originalImage;
}

- (void)setEffects:(NSArray *)effects
{
    if (_effects != effects)
    {
        _effects = effects;
        [self updateWithImage:_originalImage];
    }
}

- (void)setImage:(UIImage *)image
{
    image = image ?: self.defaultImage;
    if (_originalImage != image) {
        _originalImage = image;
    }
    [super setImage:image];
}

- (void)updateWithImage:(UIImage *)image
{
    if (!_effects || !image)
    {
        [super updateWithImage:image];
        return;
    }

    if (_showOriginalImage) {
        [super updateWithImage:image];
    }

    if (_onPostProcessStart)
    {
        _onPostProcessStart(nil);
    }

    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0), ^{
        Mat *mat = [[Mat alloc] initWithUIImage:[image normalizedImage]
                                     alphaExist:CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(image.CGImage)) > 3];

        try
        {
            for (id effect in self->_effects)
            {
                if ([effect isKindOfClass:[NSString class]])
                {
                    NSString *effectName = [(NSString *)effect stringByAppendingString:@":"];
                    SEL selector = NSSelectorFromString(effectName);
                    IMP method = [self methodForSelector:selector];
                    Mat * (*applyEffects)(id, SEL, Mat *) = (Mat * (*) (id, SEL, Mat *))method;
                    mat = applyEffects(self, selector, mat);
                }
                else
                {
                    NSDictionary *effectInfo = (NSDictionary *)effect;
                    NSString *effectName = [[effectInfo valueForKey:@"name"] stringByAppendingString:@":withOptions:"];
                    NSDictionary *options = [effectInfo valueForKey:@"options"];
                    SEL selector = NSSelectorFromString(effectName);
                    IMP method = [self methodForSelector:selector];
                    Mat * (*applyEffects)(id, SEL, Mat *, NSDictionary *) = (Mat * (*) (id, SEL, Mat *, NSDictionary *))method;
                    mat = applyEffects(self, selector, mat, options);
                }
            }

            UIImage *result = [mat toUIImage];

            RCTExecuteOnMainQueue(^{
                [super updateWithImage:result];

                if (self->_onPostProcessEnd)
                {
                    self->_onPostProcessEnd(nil);
                }
            });
        }
        catch (cv::Exception exception) {
            RCTLogError(@"An exception has occurred during post processing the image. Code = %d, Message = %@.",
                        exception.code, [NSString  stringWithCString:exception.msg.c_str() encoding:[NSString defaultCStringEncoding]]);

            if (self->_onPostProcessEnd)
            {
                self->_onPostProcessEnd(nil);
            }
        }
    });
}

#pragma mark Effects implementation

- (Mat *)bilateralFilter:(Mat *)mat
{
    return [self bilateralFilter:mat withOptions:nil];
}

- (Mat *)bilateralFilter:(Mat *)mat withOptions:(NSDictionary *)options
{
    NSNumber *d = (NSNumber *)[options valueForKey:@"d"] ?: @(5);
    NSNumber *sigmaColor = (NSNumber *)[options valueForKey:@"sigmaColor"] ?: @(160);
    NSNumber *sigmaSpace = (NSNumber *)[options valueForKey:@"sigmaSpace"] ?: @(160);
    NSNumber *borderType = (NSNumber *)[options valueForKey:@"borderType"] ?: @(BORDER_DEFAULT);
    NSNumber *iterations = (NSNumber *)[options valueForKey:@"iterations"] ?: @(1);

    if (mat.channels > 3) {
        [Imgproc cvtColor:mat dst:mat code:COLOR_BGRA2BGR];
    }

    Mat *dst = [[Mat alloc] initWithRows:mat.rows cols:mat.cols type:mat.type];
    for (int i = 0; i < [iterations intValue]; i++) {
        [Imgproc bilateralFilter:mat
                             dst:dst
                               d:[d intValue]
                      sigmaColor:[sigmaColor doubleValue]
                      sigmaSpace:[sigmaSpace doubleValue]
                      borderType:(BorderTypes)[borderType intValue]];
        
        Mat *tmp = mat; mat = dst; dst = tmp;
    }
    
    return mat;
}

- (Mat *)blur:(Mat *)mat
{
    return [self blur:mat withOptions:nil];
}

- (Mat *)blur:(Mat *)mat withOptions:(NSDictionary *)options
{
    NSNumber *anchorPointX = (NSNumber *)[options valueForKey:@"anchorPointX"] ?: @(-1);
    NSNumber *anchorPointY = (NSNumber *)[options valueForKey:@"anchorPointY"] ?: @(-1);
    NSNumber *borderType = (NSNumber *)[options valueForKey:@"borderType"] ?: @(BORDER_DEFAULT);
    NSNumber *ksizeWidth = (NSNumber *)[options valueForKey:@"ksizeWidth"] ?: @(3);
    NSNumber *ksizeHeight = (NSNumber *)[options valueForKey:@"ksizeHeight"] ?: @(3);
    NSNumber *iterations = (NSNumber *)[options valueForKey:@"iterations"] ?: @(1);

    Size2i *ksize = [[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]];
    Point2i *anchor = [[Point2i alloc] initWithVals:@[anchorPointX, anchorPointY]];

    for (int i = 0; i < [iterations intValue]; i++) {
        [Imgproc blur:mat dst:mat ksize:ksize anchor:anchor borderType:(BorderTypes)[borderType intValue]];
    }

    return mat;
}

- (Mat *)flip:(Mat *)mat
{
    return [self flip:mat withOptions:nil];
}

- (Mat *)flip:(Mat *)mat withOptions:(NSDictionary *) options
{
    NSNumber *flipCode = (NSNumber *)[options valueForKey:@"flipCode"] ?: @(-1);

    [Core flip:mat dst:mat flipCode:[flipCode intValue]];
    return mat;
}

- (Mat *)GaussianBlur:(Mat *)mat
{
    return [self GaussianBlur:mat withOptions:nil];
}

- (Mat *)GaussianBlur:(Mat *)mat withOptions:(NSDictionary *) options
{
    NSNumber *ksizeWidth = (NSNumber *)[options valueForKey:@"ksizeWidth"] ?: @(3);
    NSNumber *ksizeHeight = (NSNumber *)[options valueForKey:@"ksizeHeight"] ?: @(3);
    NSNumber *sigmaX = (NSNumber *)[options valueForKey:@"sigmaX"] ?: @(0.0);
    NSNumber *sigmaY = (NSNumber *)[options valueForKey:@"sigmaY"] ?: @(0.0);
    NSNumber *borderType = (NSNumber *)[options valueForKey:@"borderType"] ?: @(BORDER_DEFAULT);
    NSNumber *iterations = (NSNumber *)[options valueForKey:@"iterations"] ?: @(1);

    for (int i = 0; i < [iterations intValue]; i++)
    {
        [Imgproc GaussianBlur:mat
                          dst:mat
                        ksize:[[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]]
                       sigmaX:[sigmaX doubleValue]
                       sigmaY:[sigmaY doubleValue]
                   borderType:(BorderTypes)[borderType intValue]];
    }

    return mat;
}

- (Mat *)grayscale:(Mat *)mat
{
    return [self grayscale:mat withOptions:nil];
}

- (Mat *)grayscale:(Mat *)mat withOptions:(NSDictionary *)__unused options
{
    if ([mat channels] > 1)
    {
        [Imgproc cvtColor:mat dst:mat code:COLOR_BGR2GRAY];
    }

    [Imgproc cvtColor:mat dst:mat code:COLOR_GRAY2BGR];
    return mat;
}

- (Mat *)medianBlur:(Mat *)mat
{
    return [self medianBlur:mat withOptions:nil];
}

- (Mat *)medianBlur:(Mat *)mat withOptions:(NSDictionary *)options
{
    NSNumber *ksize = (NSNumber *)[options valueForKey:@"ksize"] ?: @(3);
    NSNumber *iterations = (NSNumber *)[options valueForKey:@"iterations"] ?: @(1);

    for (int i = 0; i < [iterations intValue]; i++)
    {
        [Imgproc medianBlur:mat dst:mat ksize:[ksize intValue]];
    }
    return mat;
}

@end
