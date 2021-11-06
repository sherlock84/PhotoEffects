import React from 'react';
import { ActivityIndicator, ImageStyle, LayoutChangeEvent, StyleProp, View, ViewProps } from 'react-native';
import { map, mapTo, withLatestFrom } from 'rxjs';
import { useEventObservable, useObserver, useStateBehavior, useTailwind } from '../hooks';
import OCVImage from './OCVImage';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  initialScale?: PhotoScale;
  photo: Photo;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(
  ({ initialScale = 'FitToScreen', onLayout, photo, ...props }, forwardedRef) => {
    const tw = useTailwind();
    const scalingFactor$ = useStateBehavior(initialScale);
    const style$ = useStateBehavior<StyleProp<ImageStyle>>({ opacity: 0 });
    const showActivityIndicator$ = useStateBehavior(true);
    const [onPostProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
    useObserver(onPostProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);
    const [layout$, emitLayout] = useEventObservable(
      React.useCallback(
        (event: LayoutChangeEvent) => {
          if (typeof onLayout === 'function') {
            onLayout(event);
          }
        },
        [onLayout],
      ),
    );
    useObserver(
      layout$.pipe(
        withLatestFrom(scalingFactor$),
        map(toImageStyle),
        map(style => [style, { opacity: 1 }]),
      ),
      style$,
    );

    return (
      <View onLayout={emitLayout} ref={forwardedRef} {...props}>
        <OCVImage
          onPostProcessEnd={emitPostProcessEnd}
          resizeMode="cover"
          source={{ uri: photo.uri, height: photo.height, width: photo.width }}
          style={style$.value}
        />
        {showActivityIndicator$.value && (
          <View style={tw`absolute inset-0 items-center justify-center`}>
            <ActivityIndicator
              color={tw.prefixMatch('dark') ? 'black' : 'white'}
              size="large"
              style={tw`rounded-lg p-2 dark:bg-white/25 bg-black/25`}
            />
          </View>
        )}
      </View>
    );
  },
);

export default React.memo(PhotoEditor);

function toImageStyle([event, scalingFactor]: [LayoutChangeEvent, PhotoScale | undefined]): ImageStyle | null {
  switch (scalingFactor) {
    case 'FitToScreen':
      return {
        height: event.nativeEvent.layout.height,
        width: event.nativeEvent.layout.width,
      };

    default:
      return null;
  }
}
