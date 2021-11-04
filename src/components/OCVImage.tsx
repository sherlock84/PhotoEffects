import React from 'react';
import { Image, ImageProps } from 'react-native';
import { catchError, defer, EMPTY, iif, mapTo, switchMapTo } from 'rxjs';
import { getLogger, useEventObservable, useObserver, useReactTag, useStateBehaviorSubject } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  onLoadEnd = () => undefined,
  onLoadStart = () => undefined,
  ...props
}) => {
  const pendingLoad$ = useStateBehaviorSubject(false);
  const pendingPostProcess$ = useStateBehaviorSubject(false);
  const [reactTagRef, imageRef] = useReactTag<Image>();
  const [onLoadStart$, emitLoadStart] = useEventObservable(onLoadStart);
  const [onLoadEnd$, emitLoadEnd] = useEventObservable(onLoadEnd);
  useObserver(onLoadStart$.pipe(mapTo(true)), pendingLoad$);
  useObserver(onLoadEnd$.pipe(mapTo(false)), pendingLoad$);
  useObserver(onLoadEnd$.pipe(mapTo(true)), pendingPostProcess$);
  useObserver(
    onLoadEnd$.pipe(
      switchMapTo(
        iif(
          () => !!reactTagRef.current,
          defer(() => OpenCV.grayscale(reactTagRef.current!)),
          EMPTY,
        ).pipe(
          catchError((error, caught) => {
            logger.error('An error occurred while post-processing image.', error);
            return caught;
          }),
        ),
      ),
    ),
  );

  return <Image onLoadEnd={emitLoadEnd} onLoadStart={emitLoadStart} ref={imageRef} {...props} />;
};

export default React.memo(OCVImage);
