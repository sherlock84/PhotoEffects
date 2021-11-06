import React from 'react';
import {
  ActivityIndicator,
  Animated,
  LayoutChangeEvent,
  LayoutRectangle,
  StyleProp,
  View,
  ViewProps,
  ViewStyle,
} from 'react-native';
import { PanGestureHandler, PanGestureHandlerProps, State } from 'react-native-gesture-handler';
import { map, mapTo, of, withLatestFrom } from 'rxjs';
import { useEventObservable, useObserver, useStateBehavior, useTailwind } from '../hooks';
import OCVImage from './OCVImage';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  initialScale?: PhotoScale;
  photo: Photo;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(
  ({ initialScale, onLayout, photo, ...props }, forwardedRef) => {
    const tw = useTailwind();
    const scalingFactor$ = useStateBehavior(initialScale);
    const style$ = useStateBehavior<StyleProp<ViewStyle>>({ opacity: 0 });
    const showActivityIndicator$ = useStateBehavior(true);
    const [onPostProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
    useObserver(onPostProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);
    const translate = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));
    const offsetX = React.useRef(0);
    const offsetY = React.useRef(0);
    const onGestureEvent = React.useRef(
      Animated.event(
        [
          {
            nativeEvent: {
              translationX: translate.current.x,
              translationY: translate.current.y,
            },
          },
        ],
        { useNativeDriver: true },
      ),
    );
    const handleStateChange = React.useCallback<Required<PanGestureHandlerProps>['onHandlerStateChange']>(event => {
      if (event.nativeEvent.oldState === State.ACTIVE) {
        offsetX.current += event.nativeEvent.translationX;
        offsetY.current += event.nativeEvent.translationY;
        translate.current.setOffset({ x: offsetX.current, y: offsetY.current });
        translate.current.setValue({ x: 0, y: 0 });
      }
    }, []);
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
        map(event => event.nativeEvent.layout),
        withLatestFrom(of(photo), scalingFactor$),
        map(toImageStyle),
        map(style => [style, { opacity: 1 }]),
      ),
      style$,
    );

    return (
      <View onLayout={emitLayout} ref={forwardedRef} {...props}>
        <PanGestureHandler
          maxPointers={1}
          onGestureEvent={onGestureEvent.current}
          onHandlerStateChange={handleStateChange}
        >
          <Animated.View style={[style$.value, { transform: translate.current.getTranslateTransform() }]}>
            <OCVImage
              onPostProcessEnd={emitPostProcessEnd}
              resizeMode="cover"
              source={{ uri: photo.uri, height: photo.height, width: photo.width }}
              style={tw`flex-1`}
            />
          </Animated.View>
        </PanGestureHandler>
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

function toImageStyle(args: [LayoutRectangle, Photo, PhotoScale | undefined]): ViewStyle | undefined {
  const [{ height: viewHeight, width: viewWidth }, { height, width }, scalingFactor] = args;
  switch (scalingFactor) {
    case 'FitToScreen':
      return { height: viewHeight, width: viewWidth };

    default:
      return { height, width };
  }
}
