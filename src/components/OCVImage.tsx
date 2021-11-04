import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps, Image, ImageProps, View } from 'react-native';
import { catchError, EMPTY, iif, mapTo, switchMapTo } from 'rxjs';
import tw from 'twrnc';
import { getLogger, useEventObservable, useObserver, useReactTag, useStateBehaviorSubject } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {
  activityIndicatorSize?: ActivityIndicatorProps['size'];
  showLoadActivityIndicator?: boolean;
  showPostProcessAcitivtyIndicator?: boolean;
}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  activityIndicatorSize = 'large',
  onLoadEnd = () => undefined,
  onLoadStart = () => undefined,
  showLoadActivityIndicator = false,
  showPostProcessAcitivtyIndicator = false,
  ...props
}) => {
  const pendingLoad$ = useStateBehaviorSubject(false);
  const pendingPostProcess$ = useStateBehaviorSubject(false);
  const [reactTagRef, imageRef] = useReactTag<Image>();
  const [onLoadStart$, handleLoadStart] = useEventObservable(onLoadStart);
  const [onLoadEnd$, handleLoadEnd] = useEventObservable(onLoadEnd);
  useObserver(onLoadStart$.pipe(mapTo(true)), pendingLoad$);
  useObserver(onLoadEnd$.pipe(mapTo(false)), pendingLoad$);
  useObserver(onLoadEnd$.pipe(mapTo(true)), pendingPostProcess$);
  useObserver(
    onLoadEnd$.pipe(
      switchMapTo(
        iif(() => !!reactTagRef.current, OpenCV.grayscale(reactTagRef.current!), EMPTY).pipe(
          catchError((error, caught) => {
            logger.error('An error occurred while post-processing image.', error);
            return caught;
          }),
        ),
      ),
    ),
  );

  return (
    <>
      <Image onLoadEnd={handleLoadEnd} onLoadStart={handleLoadStart} ref={imageRef} {...props} />
      {((showLoadActivityIndicator && pendingLoad$.value) ||
        (showPostProcessAcitivtyIndicator && pendingPostProcess$.value)) && (
        <View
          style={tw.style(
            'absolute inset-0 items-center justify-center bg-opacity-80',
            tw.prefixMatch('dark') ? 'bg-black' : 'bg-white',
          )}
        >
          <ActivityIndicator size={activityIndicatorSize} />
        </View>
      )}
    </>
  );
};

export default React.memo(OCVImage);
