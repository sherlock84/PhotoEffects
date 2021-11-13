#import <opencv2/opencv.hpp>
#import <opencv2/Core.h>
#import <opencv2/Imgcodecs.h>
#import <opencv2/Imgproc.h>
#import <opencv2/Mat.h>
#import <opencv2/Mat+Converters.h>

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
        
        for (id effect in self->_effects) {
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
    });
}

#pragma mark Effects implementation

- (Mat *)flip:(Mat *)mat
{
    [Core flip:mat dst:mat flipCode:-1];
    return mat;
}

- (Mat *)fliph:(Mat *)mat
{
    [Core flip:mat dst:mat flipCode:1];
    return mat;
}

- (Mat *)flipv:(Mat *)mat
{
    [Core flip:mat dst:mat flipCode:0];
    return mat;
}

- (Mat *)grayscale:(Mat *)mat
{
    if ([mat channels] > 1)
    {
        [Imgproc cvtColor:mat dst:mat code:COLOR_BGR2GRAY];
    }
    
    [Imgproc cvtColor:mat dst:mat code:COLOR_GRAY2BGR];
    return mat;
}

@end
