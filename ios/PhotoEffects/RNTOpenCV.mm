#import "RNTOpenCV.h"

#import <CoreGraphics/CoreGraphics.h>
#import <UIKit/UIKit.h>

#import <React/RCTBridge.h>
#import <React/RCTBridgeModule.h>
#import <React/RCTLog.h>
#import <React/RCTRootView.h>
#import <React/RCTUIManager.h>

#import <opencv2/Mat.h>
#import <opencv2/Mat+Converters.h>

@implementation RNTOpenCV
{
  NSLock *_lock;
  NSMutableDictionary<NSNumber *, UIImageView *> *_imageViews;
}

RCT_EXPORT_MODULE()

- (instancetype)init
{
  if (self = [super init])
  {
    self->_lock = [[NSLock alloc] init];
    self->_imageViews = [NSMutableDictionary dictionary];
  }
  return self;
}

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (UIImageView *)getOrCreateUIImageViewForReactTag:(NSNumber *)reactTag
{
  UIImageView *imageView = [self->_imageViews objectForKey:reactTag];
  if (!imageView)
  {
    imageView = [self createUIImageViewForReactTag:reactTag];
    [self->_lock lock];
    [self->_imageViews setObject:imageView forKey:reactTag];
    [self->_lock unlock];
  }
  return imageView;
}

- (UIImageView *)createUIImageViewForReactTag:(NSNumber *)reactTag
{
  UIWindow *window = [[UIApplication sharedApplication] keyWindow];
  RCTRootView *rootView = (RCTRootView *)window.rootViewController.view;
  UIView *view = [rootView.bridge.uiManager viewForReactTag:reactTag];
  
  if (!view)
  {
    RCTLogError(@"Cannot find UIView instance with reactTag %@.", reactTag);
    return nil;
  }
  
  UIImageView *imageView = [[UIImageView alloc] initWithFrame:view.layer.frame];
  if (!imageView)
  {
    RCTLogError(@"Cannot initialize a new UIImageView instsance for reactTag %@.", reactTag);
    return nil;
  }
  
  UIGraphicsImageRenderer *renderer = [[UIGraphicsImageRenderer alloc] initWithBounds:view.bounds];
  RCTLog(@"Rendering view with reactTag %@ into the UIImageView for further processing...", reactTag);
  imageView.image = [renderer imageWithActions:^(UIGraphicsImageRendererContext * _Nonnull context) {
    [view.layer renderInContext:context.CGContext];
  }];
  RCTLog(@"Done rendering view with reactTag %@ into the UIImageView.", reactTag);

  [view addSubview:imageView];
  
  return imageView;
}

RCT_EXPORT_METHOD(cleanUp:(nonnull NSNumber *) reactTag)
{
  [self->_lock lock];
  [self->_imageViews removeObjectForKey:reactTag];
  [self->_lock unlock];
  RCTLog(@"Removed the CALayer instance associated with reactTag %@.", reactTag);
}

RCT_EXPORT_METHOD(grayscale:(nonnull NSNumber *)reactTag
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)
{
  RCTLog(@"Applying grayscale effect to Image component with reactTag %@...", reactTag);
  
  RCTExecuteOnMainQueue(^{
    UIImageView *imageView = [self getOrCreateUIImageViewForReactTag:reactTag];
    
    if (!imageView)
    {
      reject(@"EINVALID_REACTTAG",
             [NSString stringWithFormat:@"Cannot get a UIImageView instance for reactTag %@.", reactTag],
             nil);
      return;
    }
    
    RCTLog(@"Done applying grayscale effect to Image component with reactTag %@.",
           reactTag);
    resolve(nil);
  });
}

@end
