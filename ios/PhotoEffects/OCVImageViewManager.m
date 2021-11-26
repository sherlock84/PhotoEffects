#import <opencv2/Core.h>

#import "OCVImageView.h"
#import "OCVImageViewManager.h"

@implementation OCVImageViewManager

RCT_EXPORT_MODULE()

RCT_EXPORT_VIEW_PROPERTY(effects, NSArray *)
RCT_EXPORT_VIEW_PROPERTY(onPostProcessEnd, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(onPostProcessStart, RCTDirectEventBlock)
RCT_EXPORT_VIEW_PROPERTY(showOriginalImage, BOOL)

- (UIView *)view
{
    return [[OCVImageView alloc] initWithBridge:self.bridge];
}

- (NSDictionary *)constantsToExport
{
    return @{
        @"BorderTypes": @{
            @"BORDER_CONSTANT": @(BORDER_CONSTANT),
            @"BORDER_DEFAULT": @(BORDER_DEFAULT),
            @"BORDER_ISOLATED": @(BORDER_ISOLATED),
            @"BORDER_REFLECT": @(BORDER_REFLECT),
            @"BORDER_REFLECT101": @(BORDER_REFLECT101),
            @"BORDER_REFLECT_101": @(BORDER_REFLECT_101),
            @"BORDER_REPLICATE": @(BORDER_REPLICATE),
            @"BORDER_WRAP": @(BORDER_WRAP),
            @"BORDER_TRANSPARENT": @(BORDER_TRANSPARENT),
        },
        @"MorphShapes": @{
            @"MORPH_RECT": @(MORPH_RECT),
            @"MORPH_CROSS": @(MORPH_CROSS),
            @"MORPH_ELLIPSE": @(MORPH_ELLIPSE),
        },
    };
}

+ (BOOL)requiresMainQueueSetup
{
    return YES;
}

@end
