import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps, Image, ImageProps, View } from 'react-native';
import { catchError, EMPTY, iif, Subscription, switchMapTo, tap } from 'rxjs';
import tw from 'twrnc';
import { getLogger, useEventObservable, useReactTag, useStateBehaviorSubject } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {
  activityIndicatorSize?: ActivityIndicatorProps['size'];
  showLoadActivityIndicator?: boolean;
  showPostProcessAcitivtyIndicator?: boolean;
}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  activityIndicatorSize = 'large',
  onLoadEnd,
  onLoadStart,
  showLoadActivityIndicator = false,
  showPostProcessAcitivtyIndicator = false,
  ...props
}) => {
  const pendingLoad$ = useStateBehaviorSubject(false);
  const pendingPostProcess$ = useStateBehaviorSubject(false);
  const [reactTagRef, imageRef] = useReactTag<Image>();
  const [onLoadStart$, handleLoadStart] = useEventObservable(onLoadStart);
  const [onLoadEnd$, handleLoadEnd] = useEventObservable(onLoadEnd);

  React.useEffect(() => {
    const subscription = new Subscription();
    subscription.add(onLoadStart$.subscribe(() => pendingLoad$.next(true)));
    subscription.add(
      onLoadEnd$
        .pipe(
          tap(() => pendingLoad$.next(false)),
          tap(() => pendingPostProcess$.next(true)),
          switchMapTo(
            iif(() => !!reactTagRef.current, OpenCV.grayscale(reactTagRef.current!), EMPTY).pipe(
              catchError((error, caught) => {
                logger.error('An error occurred while post-processing image.', error);
                return caught;
              }),
            ),
          ),
        )
        .subscribe(),
    );

    return () => subscription.unsubscribe();
  }, [onLoadEnd$, onLoadStart$, pendingLoad$, pendingPostProcess$, reactTagRef]);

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
