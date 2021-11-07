#import "RNTLaunchScreen.h"
#import <React/RCTBridge.h>

@implementation RNTLaunchScreen

RCT_EXPORT_MODULE(LaunchScreen)

static bool waiting = true;
static bool addedJsLoadErrorObserver = false;

+ (void)show
{
    if (!addedJsLoadErrorObserver)
    {
        [[NSNotificationCenter defaultCenter] addObserver:self selector:@selector(jsLoadError:) name:RCTJavaScriptDidFailToLoadNotification object:nil];
        addedJsLoadErrorObserver = true;
    }
    
    while (waiting)
    {
        NSDate* later = [NSDate dateWithTimeIntervalSinceNow:0.1];
        [[NSRunLoop mainRunLoop] runUntilDate:later];
    }
}

+ (void) hide {
    dispatch_async(dispatch_get_main_queue(), ^{
        waiting = false;
    });
}

+ (void) jsLoadError:(NSNotification*) notification
{
    [RNTLaunchScreen hide];
}

RCT_EXPORT_METHOD(hide) {
    [RNTLaunchScreen hide];
}

@end
