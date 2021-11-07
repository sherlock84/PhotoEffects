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

@implementation RNTOpenCV

RCT_EXPORT_MODULE()

- (dispatch_queue_t)methodQueue
{
    return dispatch_get_main_queue();
}

RCT_EXPORT_METHOD(grayscale:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
    RCTRootView *rootView = (RCTRootView *)[[UIApplication sharedApplication] keyWindow].rootViewController.view;
    UIView *view = [rootView.bridge.uiManager viewForReactTag:reactTag];

    if (!view)
    {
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
    UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithBounds:view.bounds format:rendererFormat];

    RCTLog(@"Rendering view with reactTag %@ into the UIImageView buffer...", reactTag);
    UIImage* source = [renderer imageWithActions:^(UIGraphicsImageRendererContext * _Nonnull context) {
        [view.layer renderInContext:context.CGContext];
    }];
    RCTLog(@"Done rendering view with reactTag %@ into the UIImageView buffer.", reactTag);

    dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0), ^{
        if (CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(source.CGImage)) != 1)
        {
            RCTLog(@"Applying grayscale effect to Image component with reactTag %@...", reactTag);

            Mat *sourceMat = [[Mat alloc] initWithUIImage:source];
            Mat *targetMat = [[Mat alloc] init];
            [Imgproc cvtColor:sourceMat dst:targetMat code:COLOR_BGR2GRAY];
            UIImage *target = [targetMat toUIImage];

            RCTExecuteOnMainQueue(^{
                UIImageView *imageView = [[UIImageView alloc] initWithFrame:view.frame];
                imageView.image = target;
                [view addSubview:imageView];

                RCTLog(@"Done applying grayscale effect to Image component with reactTag %@.",
                       reactTag);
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

@end
