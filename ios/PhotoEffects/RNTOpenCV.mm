#import <opencv2/Core.h>
#import <opencv2/Size2i.h>
#import <opencv2/Imgproc.h>
#import <opencv2/Mat.h>
#import <opencv2/Mat+Converters.h>

#import "RNTOpenCV.h"

#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>

#import <React/RCTBridge.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTLog.h>
#import <React/RCTRootView.h>
#import <React/RCTUIManager.h>
#import <React/RCTUIManagerUtils.h>
#import <React/RCTUtils.h>
#import <React/UIView+React.h>

@interface RNTOpenCV ()

@property (nonatomic, strong) NSMutableDictionary<NSNumber *, UIImageView *> *imageViews;

@end

@implementation RNTOpenCV

RCT_EXPORT_MODULE()

- (instancetype)init
{
    if (self = [super init])
    {
        _imageViews = [NSMutableDictionary dictionary];
    }
    return self;
}

- (dispatch_queue_t)methodQueue
{
    return dispatch_get_main_queue();
}

+ (BOOL)requiresMainQueueSetup
{
    return YES;
}

RCT_EXPORT_METHOD(applyEffects:(NSArray<NSDictionary *> *)effects
                  to:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    RCTRootView *rootView = (RCTRootView *)[[UIApplication sharedApplication] keyWindow].rootViewController.view;
    UIView *view = [rootView.bridge.uiManager viewForReactTag:reactTag];

    if (!view)
    {
        RCTLog(@"Cannot find UIView associated with reactTag %@.", reactTag);
        reject(@"E_INVALID_REACT_TAG", [NSString stringWithFormat:@"Cannot find UIView associated with reactTag %@.", reactTag], nil);
        return;
    }

    UIGraphicsImageRendererFormat *rendererFormat = [[UIGraphicsImageRendererFormat alloc] init];
    if (@available(iOS 12.0, *))
    {
        rendererFormat.preferredRange = UIGraphicsImageRendererFormatRangeStandard;
    }
    else
    {
        rendererFormat.prefersExtendedRange = NO;
    }

    RCTLog(@"Rendering view with reactTag %@ into the UIImageView buffer (%.0fx%.0f)...",
           reactTag, view.bounds.size.width, view.bounds.size.height);
    UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithSize:view.bounds.size format:rendererFormat];
    UIImage* source = [renderer imageWithActions:^(UIGraphicsImageRendererContext * _Nonnull context) {
        [view.layer renderInContext:context.CGContext];
    }];
    RCTLog(@"Done rendering view with reactTag %@ into the UIImageView buffer (%.0fx%.0f).",
           reactTag, source.size.width, source.size.height);

    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0), ^{
        if (CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(source.CGImage)) != 1)
        {
            RCTLog(@"Applying effects to UIImageView buffer for reactTag %@...", reactTag);
            Mat *sourceMat = [[Mat alloc] initWithUIImage:source alphaExist:YES];
            RCTLog(@"Source matrix size [%dx%d] (Actual size: %dx%d).",
                   sourceMat.cols, sourceMat.rows,
                   sourceMat.size.width, sourceMat.size.height);
            Mat *targetMat = [[Mat alloc] init];
            [Imgproc cvtColor:sourceMat dst:targetMat code:COLOR_RGB2GRAY];
            targetMat = [targetMat reshape:1];
            RCTLog(@"Target matrix size [%dx%d] (Acutal size: %dx%d).",
                   targetMat.cols, targetMat.rows,
                   targetMat.size.width, targetMat.size.height);
            UIImage *target = [targetMat toUIImage];
            RCTLog(@"Done applying effects to UIImageView buffer for reactTag %@ (%.0fx%.0f).",
                   reactTag, target.size.width, target.size.height);
            
            RCTExecuteOnMainQueue(^{
                [self cleanUp:reactTag];
                UIImageView *imageView = [[UIImageView alloc] initWithFrame:view.frame];
                imageView.image = target;
                [view.superview addSubview:imageView];
                [self.imageViews setObject:imageView forKey:reactTag];

                resolve(nil);
            });
        }
        else
        {
            RCTLog(@"Image component with reactTag %@ is already in grayscale colorspace. Nothing to do here.",
                   reactTag);
            resolve(nil);
        }
    });
}

RCT_EXPORT_METHOD(cleanUp:(nonnull NSNumber *)reactTag)
{
    UIImageView *imageView = [self.imageViews objectForKey:reactTag];
    if (imageView)
    {
        if (imageView.superview)
        {
            [imageView.superview willRemoveSubview:imageView];
            [imageView removeFromSuperview];
        }
        [self.imageViews removeObjectForKey:reactTag];
    }
}

@end
