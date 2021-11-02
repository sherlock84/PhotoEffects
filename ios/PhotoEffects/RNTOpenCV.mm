#import <opencv2/opencv.hpp>
#import <opencv2/imgcodecs/ios.h>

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
  
  RCTExecuteOnUIManagerQueue(^{
    [rootView.bridge.uiManager addUIBlock:^(RCTUIManager *uiManager, NSDictionary<NSNumber *,UIView *> *viewRegistry) {
      UIView *view = [viewRegistry objectForKey:reactTag];
      
      UIGraphicsImageRendererFormat *rendererFormat = [[UIGraphicsImageRendererFormat alloc] init];
      if (@available(iOS 12.0, *)) {
        rendererFormat.preferredRange = UIGraphicsImageRendererFormatRangeStandard;
      } else {
        rendererFormat.prefersExtendedRange = NO;
      }
      UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithBounds:view.bounds format:rendererFormat];
      
      RCTLog(@"Rendering view with reactTag %@ into the UIImageView buffer...", reactTag);
      __block UIImage* image = [renderer imageWithActions:^(UIGraphicsImageRendererContext * _Nonnull context) {
        [view.layer renderInContext:context.CGContext];
      }];
      RCTLog(@"Done rendering view with reactTag %@ into the UIImageView buffer.", reactTag);

      dispatch_async(dispatch_get_global_queue(DISPATCH_QUEUE_PRIORITY_BACKGROUND, 0), ^{
        RCTLog(@"Applying grayscale effect to Image component with reactTag %@...", reactTag);
        
        if (CGColorSpaceGetNumberOfComponents(CGImageGetColorSpace(image.CGImage)) != 1)
        {
          cv::Mat sourceMat;
          UIImageToMat(image, sourceMat);
          
          cv::Mat targetMat;
          cv::cvtColor(sourceMat, targetMat, cv::COLOR_BGR2GRAY);
          image = MatToUIImage(targetMat);
          
          sourceMat.release();
          targetMat.release();
        }
        
        RCTExecuteOnMainQueue(^{
          UIImageView *imageView = [[UIImageView alloc] initWithFrame:view.frame];
          imageView.image = image;
          [view addSubview:imageView];
          
          RCTLog(@"Done applying grayscale effect to Image component with reactTag %@.",
                 reactTag);
          resolve(nil);
        });
      });
    }];
  });
  
  [rootView setNeedsLayout];
}

@end
