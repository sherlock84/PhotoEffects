#import <opencv2/Mat.h>
#import <Foundation/Foundation.h>

@interface OCVImageViewOperation : NSOperation
@property (nullable, readonly, retain) NSError *error;
@property (nullable, readonly, retain) Mat *result;
- (nonnull instancetype)initWithName:(nonnull NSString *)name
                         withOptions:(nullable NSDictionary *)options
                           dependsOn:(nullable NSOperation *)dependency;
@end
