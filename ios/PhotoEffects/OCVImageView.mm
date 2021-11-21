#import <opencv2/opencv.hpp>
#import <opencv2/Core.h>
#import <opencv2/Imgcodecs.h>
#import <opencv2/Imgproc.h>
#import <opencv2/Mat.h>
#import <opencv2/Mat+Converters.h>
#import <opencv2/Point2i.h>
#import <opencv2/Size2i.h>

#import "OCVImageView.h"
#import "OCVImageViewOperation.h"
#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>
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
    NSOperationQueue *_operationQueue;
    UIImage *_originalImage;
}

- (instancetype)initWithBridge:(RCTBridge *)bridge
{
    if (self = [super initWithBridge:bridge])
    {
        self->_operationQueue = [[NSOperationQueue alloc] init];
        self->_operationQueue.name = @"io.github.sherlock84.photoeffects.OpenCVOperationQueue";
    }
    return self;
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
    if (!image || !_effects || _effects.count == 0)
    {
        [super updateWithImage:image];
        return;
    }

    if (_showOriginalImage) [super updateWithImage:image];
    
    [_operationQueue cancelAllOperations];
    if (_onPostProcessStart) _onPostProcessStart(nil);
    
    NSOperation *operation = [[NSInvocationOperation alloc] initWithTarget:self
                                                                  selector:@selector(operationStart:)
                                                                    object:image];
    [_operationQueue addOperation:operation];
    
    for (int index = 0; index < self.effects.count; index++)
    {
        id effect = self.effects[index];
        
        NSString *name;
        NSDictionary *options;
        if ([effect isKindOfClass:[NSString class]])
        {
            name = effect;
            options = nil;
        }
        else
        {
            NSDictionary *effectInfo = (NSDictionary *)effect;
            name = [effectInfo valueForKey:@"name"];
            options = [effectInfo valueForKey:@"options"];
        }
        
        operation = [[OCVImageViewOperation alloc] initWithName:name withOptions:options dependsOn:operation];
        if (index == self.effects.count - 1)
        {
            __weak OCVImageViewOperation *weakOperation = (OCVImageViewOperation *)operation;
            __weak RCTDirectEventBlock weakPostProcessEnd = self.onPostProcessEnd;
            [operation setCompletionBlock:^{
                if (!weakOperation.isCancelled)
                {
                    id mat = [weakOperation result];
                    if (mat && [mat isKindOfClass:[Mat class]])
                    {
                        UIImage *result = [mat toUIImage];
                        RCTExecuteOnMainQueue(^{
                            [super updateWithImage:result];
                        });
                    }
                }
                
                if (weakPostProcessEnd) weakPostProcessEnd(nil);
            }];
        }
        
        [_operationQueue addOperation:operation];
    }
}

- (id)operationStart:(UIImage *)image
{
    return [[Mat alloc] initWithUIImage:[image normalizedImage]
                             alphaExist:CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(image.CGImage)) > 3];
}

@end
