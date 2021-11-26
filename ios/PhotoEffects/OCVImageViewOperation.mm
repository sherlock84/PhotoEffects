#import "OCVImageViewOperation.h"

#import <opencv2/Core.h>
#import <opencv2/Imgcodecs.h>
#import <opencv2/Imgproc.h>
#import <opencv2/Mat+Converters.h>
#import <opencv2/Point2i.h>
#import <opencv2/Size2i.h>

#import <React/RCTLog.h>

const NSErrorDomain domain = @"io.github.sherlock84.photoeffects";

#if !(OCV_USE_OPTION)
#define OCV_USE_OPTION(options, name, nstype, default) nstype *name = (nstype *)[options valueForKey:@#name] ?: @(default);
#endif

@interface NSOperation (OpenCV)
@property (nullable, readonly, retain) NSError *error;
@property (nullable, readonly, retain) id result;
@end

@interface OCVImageViewOperation (Internal)
@property (nullable, nonatomic, readwrite, retain) NSError *error;
@property (nullable, nonatomic, readwrite, retain) Mat *result;
@end

@implementation OCVImageViewOperation
{
    BOOL _continueOnError;
    NSOperation *_dependency;
    NSString *_name;
    NSDictionary *_options;
}

- (nonnull instancetype)initWithName:(nonnull NSString *)name
                         withOptions:(nullable NSDictionary *)options
                           dependsOn:(nullable NSOperation *)dependency
{
    if (self = [super init])
    {
        _name = name;
        _options = options;
        
        OCV_USE_OPTION(options, continueOnError, NSNumber, NO);
        _continueOnError = [continueOnError boolValue];
        
        if (dependency)
        {
            _dependency = dependency;
            [super addDependency:dependency];
        }
    }
    return self;
}

- (void)main
{
    _result = nil;
    
    if (!_dependency || ![_dependency respondsToSelector:@selector(result)]) return;
    if ([_dependency respondsToSelector:@selector(error)])
    {
        _error = [_dependency error];
        if (_error && !_continueOnError) return;
    }
    id mat = [_dependency result];
    if (![mat isKindOfClass:[Mat class]]) return;
    
    try
    {
        NSString *methodSelector = [_name stringByAppendingString:@":withOptions:"];
        SEL selector = NSSelectorFromString(methodSelector);
        IMP method = [self methodForSelector:selector];
        Mat * (*effectMethod)(id, SEL, Mat *, NSDictionary *) = (Mat * (*) (id, SEL, Mat *, NSDictionary *))method;
        _result = effectMethod(self, selector, mat, _options);
    }
    catch (cv::Exception exception)
    {
        NSString *errorMessage = [NSString stringWithCString:exception.msg.c_str() encoding:[NSString defaultCStringEncoding]];
        RCTLogError(@"An exception has occurred while applying effect %@. Code = %d, Message = %@.",
                    _name, exception.code, errorMessage);
        _error = [NSError errorWithDomain:domain
                                     code:exception.code
                                 userInfo: @{ @"error_code": @(exception.code),
                                              @"error_message": errorMessage
                                           }];
    }
}

RCT_NOT_IMPLEMENTED(- (void)addDependency:(NSOperation *)op)
RCT_NOT_IMPLEMENTED(- (void)removeDependency:(NSOperation *)op)

#pragma mark Effects implementation

- (Mat *)bilateralFilter:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, d, NSNumber, 5);
    OCV_USE_OPTION(options, sigmaColor, NSNumber, 160);
    OCV_USE_OPTION(options, sigmaSpace, NSNumber, 160);
    OCV_USE_OPTION(options, borderType, NSNumber, BORDER_DEFAULT);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);
    
    if (mat.channels > 3) {
        [Imgproc cvtColor:mat dst:mat code:COLOR_BGRA2BGR];
    }
    
    Mat *dst = [[Mat alloc] initWithRows:mat.rows cols:mat.cols type:mat.type];
    for (int i = 0; i < [iterations intValue]; i++) {
        if (self.isCancelled) return mat;
        
        [Imgproc bilateralFilter:mat
                             dst:dst
                               d:[d intValue]
                      sigmaColor:[sigmaColor doubleValue]
                      sigmaSpace:[sigmaSpace doubleValue]
                      borderType:(BorderTypes)[borderType intValue]];
        
        Mat *tmp = mat; mat = dst; dst = tmp;
    }
    
    return mat;
}

- (Mat *)blur:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, anchorPointX, NSNumber, -1);
    OCV_USE_OPTION(options, anchorPointY, NSNumber, -1);
    OCV_USE_OPTION(options, borderType, NSNumber, BORDER_DEFAULT);
    OCV_USE_OPTION(options, ksizeWidth, NSNumber, 3);
    OCV_USE_OPTION(options, ksizeHeight, NSNumber, 3);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);

    Size2i *ksize = [[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]];
    Point2i *anchor = [[Point2i alloc] initWithVals:@[anchorPointX, anchorPointY]];
    
    for (int i = 0; i < [iterations intValue]; i++) {
        if (self.isCancelled) return mat;
        
        [Imgproc blur:mat
                  dst:mat
                ksize:ksize
               anchor:anchor
           borderType:(BorderTypes)[borderType intValue]];
    }
    
    return mat;
}

- (Mat *)boxFilter:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, ksizeWidth, NSNumber, 3);
    OCV_USE_OPTION(options, ksizeHeight, NSNumber, 3);
    OCV_USE_OPTION(options, anchorPointX, NSNumber, -1);
    OCV_USE_OPTION(options, anchorPointY, NSNumber, -1);
    OCV_USE_OPTION(options, normalize, NSNumber, YES);
    OCV_USE_OPTION(options, borderType, NSNumber, BORDER_DEFAULT);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);
    
    Size2i *ksize = [[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]];
    Point2i *anchor = [[Point2i alloc] initWithVals:@[anchorPointX, anchorPointY]];
    
    for (int i = 0; i < [iterations intValue]; i++) {
        if (self.isCancelled) return mat;
        
        [Imgproc boxFilter:mat
                       dst:mat
                    ddepth:-1
                     ksize:ksize
                    anchor:anchor
                 normalize:[normalize boolValue]
                borderType:(BorderTypes)[borderType intValue]];
    }
    
    return mat;
}

- (Mat *)dilate:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, kshape, NSNumber, MORPH_CROSS);
    OCV_USE_OPTION(options, ksizeWidth, NSNumber, 3);
    OCV_USE_OPTION(options, ksizeHeight, NSNumber, 3);
    OCV_USE_OPTION(options, anchorPointX, NSNumber, -1);
    OCV_USE_OPTION(options, anchorPointY, NSNumber, -1);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);
    OCV_USE_OPTION(options, borderType, NSNumber, BORDER_DEFAULT);

    Size2i *ksize = [[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]];
    Point2i *anchor = [[Point2i alloc] initWithVals:@[anchorPointX, anchorPointY]];
    Mat *kernel = [Imgproc getStructuringElement:(MorphShapes)[kshape intValue]
                                           ksize:ksize
                                          anchor:anchor];
    
    [Imgproc dilate:mat
                dst:mat
             kernel:kernel
             anchor:anchor
         iterations:[iterations intValue]
         borderType:(BorderTypes)[borderType intValue]];
    // TODO: Implement borderValue here.
    
    return mat;
}

- (Mat *)flip:(Mat *)mat withOptions:(NSDictionary *)options
{
    NSNumber *flipCode = (NSNumber *)[options valueForKey:@"flipCode"] ?: @(-1);
    
    [Core flip:mat dst:mat flipCode:[flipCode intValue]];
    return mat;
}

- (Mat *)GaussianBlur:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, ksizeWidth, NSNumber, 3);
    OCV_USE_OPTION(options, ksizeHeight, NSNumber, 3);
    OCV_USE_OPTION(options, sigmaX, NSNumber, 0.0);
    OCV_USE_OPTION(options, sigmaY, NSNumber, 0.0);
    OCV_USE_OPTION(options, borderType, NSNumber, BORDER_DEFAULT);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);
    
    for (int i = 0; i < [iterations intValue]; i++)
    {
        if (self.isCancelled) return mat;
        
        [Imgproc GaussianBlur:mat
                          dst:mat
                        ksize:[[Size2i alloc] initWithVals:@[ksizeWidth, ksizeHeight]]
                       sigmaX:[sigmaX doubleValue]
                       sigmaY:[sigmaY doubleValue]
                   borderType:(BorderTypes)[borderType intValue]];
    }
    
    return mat;
}

- (Mat *)grayscale:(Mat *)mat withOptions:(NSDictionary *)__unused options
{
    if ([mat channels] > 1)
    {
        [Imgproc cvtColor:mat dst:mat code:COLOR_BGR2GRAY];
    }
    
    [Imgproc cvtColor:mat dst:mat code:COLOR_GRAY2BGR];
    return mat;
}

- (Mat *)medianBlur:(Mat *)mat withOptions:(NSDictionary *)options
{
    OCV_USE_OPTION(options, ksize, NSNumber, 3);
    OCV_USE_OPTION(options, iterations, NSNumber, 1);
    
    for (int i = 0; i < [iterations intValue]; i++)
    {
        if (self.isCancelled) return mat;
        
        [Imgproc medianBlur:mat dst:mat ksize:[ksize intValue]];
    }
    return mat;
}

@end
