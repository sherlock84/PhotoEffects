#import <Foundation/Foundation.h>

@interface OCVImageViewOperation : NSOperation

@property (nullable, readonly, retain) NSError *error;
@property (nullable, readonly, retain) Mat *result;
-(instancetype)initWithName:(NSString *)name withOptions:(NSDictionary *)options dependsOn:(NSOperation *)dependency;

@end
