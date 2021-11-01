#import "RNTOpenCV.h"

#import <Foundation/NSDate.h>
#import <Foundation/NSDateFormatter.h>
#import <Foundation/NSValue.h>

#import <React/RCTBridge.h>
#import <React/RCTLog.h>

@implementation RNTOpenCV

RCT_EXPORT_MODULE()

static NSDateFormatter *dateFormatter;

+ (void)initialize
{
  dateFormatter = [[NSDateFormatter alloc] init];
  [dateFormatter setDateFormat:@"yyyy-MM-dd HH:mm:ss.SSS"];
}

- (NSString *)date
{
  return [dateFormatter stringFromDate:[NSDate date]];
}

RCT_EXPORT_METHOD(cleanUp:(nonnull NSNumber *) reactTag)
{
  RCTLog(@"%@ DEBUG RNTOpenCV Cleaning up native resources associated with reactTag %@...",
         [self date], reactTag);
  RCTLog(@"%@ DEBUG RNTOpenCV Done cleaning up native resources associated with reactTag %@.",
         [self date], reactTag);
}

RCT_EXPORT_METHOD(grayscale:(nonnull NSNumber *) reactTag)
{
  RCTLog(@"%@ DEBUG RNTOpenCV Applying grayscale effect to Image component with reactTag %@...",
         [self date], reactTag);
  RCTLog(@"%@ DEBUG RNTOpenCV Done applying grayscale effect to Image component with reactTag %@.",
         [self date], reactTag);
}

@end
