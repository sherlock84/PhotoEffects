import React from 'react';
import { Image, ImageProps } from 'react-native';
import { catchError, combineLatestWith, defer, switchMap, tap } from 'rxjs';
import { getLogger, useEventObservable, useObserver, useReactTag, useValueObservable } from '../hooks';
import OpenCV, { OpenCVEffect } from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {
  effects?: Array<OpenCVEffect>;
  onPostProcessEnd?: () => void;
  onPostProcessStart?: () => void;
}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  onLoadEnd = () => undefined,
  onPostProcessEnd = () => undefined,
  onPostProcessStart = () => undefined,
  ...props
}) => {
  const [reactTagRef, imageRef] = useReactTag<Image>();
  const [onLoadEnd$, emitLoadEnd] = useEventObservable<void>(onLoadEnd);
  const effects$ = useValueObservable(props.effects);

  React.useEffect(() => {
    const reactTag = reactTagRef.current;
    return () => {
      if (reactTag) {
        OpenCV.cleanUp(reactTag);
      }
    };
  }, [reactTagRef]);

  useObserver(
    onLoadEnd$.pipe(
      combineLatestWith(effects$),
      tap(onPostProcessStart),
      switchMap(([, effects]) =>
        defer(() => OpenCV.applyEffects(effects || [], reactTagRef.current!)).pipe(
          catchError((error, caught) => {
            logger.error('An error occurred while post-processing image.', error);
            return caught;
          }),
        ),
      ),
      tap(onPostProcessEnd),
    ),
  );

  return <Image onLoadEnd={emitLoadEnd} ref={imageRef} {...props} />;
};

export default React.memo(OCVImage);
