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

@end
