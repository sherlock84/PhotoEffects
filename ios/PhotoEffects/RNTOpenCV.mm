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
{
  dispatch_queue_t _openCvQueue;
}

RCT_EXPORT_MODULE()

- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

- (instancetype)init
{
  if (self = [super init])
  {
    self->_openCvQueue = dispatch_queue_create("io.github.sherlock84.PhotoEffects", DISPATCH_QUEUE_CONCURRENT);
  }
  return self;
}

+ (BOOL)requiresMainQueueSetup
{
  return YES;
}

RCT_EXPORT_METHOD(grayscale:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  UIWindow *window = [[UIApplication sharedApplication] keyWindow];
  RCTRootView *rootView = (RCTRootView *)window.rootViewController.view;
  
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

      dispatch_async(self->_openCvQueue, ^{
        RCTLog(@"Applying grayscale effect to Image component with reactTag %@...", reactTag);
        
        cv::Mat sourceMat;
        UIImageToMat(image, sourceMat);
        if (sourceMat.channels() != 1)
        {
          cv::Mat grayMat;
          cv::cvtColor(sourceMat, grayMat, cv::COLOR_BGR2GRAY);
          image = MatToUIImage(grayMat);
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
