import React from 'react';
import { Image, ImageProps } from 'react-native';
import { catchError, defer, EMPTY, iif, switchMapTo, tap } from 'rxjs';
import { getLogger, useEventObservable, useObserver, useReactTag } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {
  onPostProcessEnd?: () => void;
  onPostProcessStart?: () => void;
}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  onLoadEnd = doNothing,
  onLoadStart = doNothing,
  onPostProcessEnd = doNothing,
  onPostProcessStart = doNothing,
  ...props
}) => {
  const [reactTagRef, imageRef] = useReactTag<Image>();
  const [onLoadEnd$, emitLoadEnd] = useEventObservable<void>(onLoadEnd);
  useObserver(
    onLoadEnd$.pipe(
      tap(onPostProcessStart),
      switchMapTo(
        iif(
          () => !!reactTagRef.current,
          defer(() => OpenCV.grayscale(reactTagRef.current!)),
          EMPTY,
        ).pipe(
          tap(onPostProcessEnd),
          catchError((error, caught) => {
            logger.error('An error occurred while post-processing image.', error);
            return caught;
          }),
        ),
      ),
    ),
  );

  return <Image onLoadEnd={emitLoadEnd} onLoadStart={onLoadStart} ref={imageRef} {...props} />;
};

export default React.memo(OCVImage);

function doNothing() {}
