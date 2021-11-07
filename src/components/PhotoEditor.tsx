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
import {
  GestureEvent,
  HandlerStateChangeEvent,
  PanGestureHandler,
  PanGestureHandlerEventPayload,
  State,
} from 'react-native-gesture-handler';
import { combineLatestWith, filter, map, mapTo, of, withLatestFrom } from 'rxjs';
import {
  useAnimatedEvent,
  useEventObservable,
  useObserver,
  useStateBehavior,
  useSubscriber,
  useTailwind,
} from '../hooks';
import OCVImage from './OCVImage';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  initialScale?: PhotoScale;
  photo: Photo;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(
  ({ initialScale = 'FitToScreen', onLayout, photo, ...props }, forwardedRef) => {
    const offset = React.useRef({ x: 0, y: 0 });
    const translation = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));
    const onGestureEvent = useAnimatedEvent<GestureEvent<PanGestureHandlerEventPayload>>([
      { nativeEvent: { translationX: translation.current.x, translationY: translation.current.y } },
    ]);

    const tw = useTailwind();
    const scalingFactor$ = useStateBehavior(initialScale);
    const showActivityIndicator$ = useStateBehavior(true);

    const [onPostProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
    useObserver(onPostProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);

    const viewSize$ = useStateBehavior({ height: 0, width: 0 });
    const photoSize$ = useStateBehavior({ height: photo.height || 0, width: photo.width || 0 });
    const panGestureEnabled$ = useStateBehavior(true);
    useObserver(
      viewSize$.pipe(combineLatestWith(photoSize$), map(toTrueIfPhotoSizeIsGreaterThanViewSize)),
      panGestureEnabled$,
    );
    const [layoutChange$, emitLayoutChange] = useEventObservable(
      React.useCallback<Required<ViewProps>['onLayout']>(event => onLayout?.(event), [onLayout]),
    );
    useObserver(layoutChange$.pipe(map(toViewSize)), viewSize$);
    useObserver(
      layoutChange$.pipe(
        map(event => event.nativeEvent.layout),
        withLatestFrom(of(photo), scalingFactor$),
        map(toImageSize),
      ),
      photoSize$,
    );

    const style$ = useStateBehavior<StyleProp<ViewStyle>>({ opacity: 0 });
    useObserver(photoSize$.pipe(map(style => [style, { opacity: 1 }])), style$);

    const [gestureState$, emitGestureState] =
      useEventObservable<HandlerStateChangeEvent<PanGestureHandlerEventPayload>>();
    useSubscriber(
      gestureState$.pipe(
        filter(event => event.nativeEvent.oldState === State.ACTIVE),
        map(event => event.nativeEvent),
        withLatestFrom(viewSize$, photoSize$),
      ),
      React.useCallback(update2DTranslation, []),
    );

    const translateX = React.useMemo(ofInterpolatedTranslateX, [
      panGestureEnabled$.value,
      photoSize$.value.width,
      viewSize$.value.width,
    ]);

    const translateY = React.useMemo(ofInterpolatedTranslateY, [
      panGestureEnabled$.value,
      photoSize$.value.height,
      viewSize$.value.height,
    ]);

    return (
      <View onLayout={emitLayoutChange} ref={forwardedRef} {...props}>
        <PanGestureHandler
          enabled={panGestureEnabled$.value}
          maxPointers={1}
          onGestureEvent={onGestureEvent}
          onHandlerStateChange={emitGestureState}
        >
          <Animated.View style={[style$.value, { transform: [{ translateX }, { translateY }] }]}>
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

    function ofInterpolatedTranslateX() {
      return !panGestureEnabled$.value
        ? translation.current.x
        : translation.current.x.interpolate({
            inputRange: [viewSize$.value.width - photoSize$.value.width - 20, 20],
            outputRange: [viewSize$.value.width - photoSize$.value.width - 20, 20],
            extrapolate: 'clamp',
          });
    }

    function ofInterpolatedTranslateY() {
      return !panGestureEnabled$.value
        ? translation.current.y
        : translation.current.y.interpolate({
            inputRange: [viewSize$.value.height - photoSize$.value.height - 20, 20],
            outputRange: [viewSize$.value.height - photoSize$.value.height - 20, 20],
            extrapolate: 'clamp',
          });
    }

    function update2DTranslation(
      args: [
        { translationX: number; translationY: number },
        { height: number; width: number },
        { height: number; width: number },
      ],
    ) {
      const [
        { translationX, translationY },
        { height: viewHeight, width: viewWidth },
        { height: photoHeight, width: photoWidth },
      ] = args;

      offset.current = { x: offset.current.x + translationX, y: offset.current.y + translationY };
      if (offset.current.x > 0) {
        offset.current.x = 0;
      } else if (offset.current.x < viewWidth - photoWidth) {
        offset.current.x = viewWidth - photoWidth;
      }

      if (offset.current.y > 0) {
        offset.current.y = 0;
      } else if (offset.current.y < viewHeight - photoHeight) {
        offset.current.y = viewHeight - photoHeight;
      }

      translation.current.setOffset({ x: offset.current.x, y: offset.current.y });
      translation.current.setValue({ x: 0, y: 0 });
    }
  },
);

export default React.memo(PhotoEditor);

function toViewSize(layoutEvent: LayoutChangeEvent) {
  return {
    height: layoutEvent.nativeEvent.layout.height,
    width: layoutEvent.nativeEvent.layout.width,
  };
}

function toImageSize(args: [LayoutRectangle, Photo, PhotoScale | undefined]) {
  const [{ height: viewHeight, width: viewWidth }, { height = 0, width = 0 }, scalingFactor] = args;
  switch (scalingFactor) {
    case 'FitToScreen':
      return { height: viewHeight, width: viewWidth };

    default:
      return { height, width };
  }
}

function toTrueIfPhotoSizeIsGreaterThanViewSize(
  args: [{ height: number; width: number }, { height: number; width: number }],
) {
  const [{ height: viewHeight, width: viewWidth }, { height: photoHeight, width: photoWidth }] = args;
  return photoHeight > viewHeight || photoWidth > viewWidth;
}
