import React from 'react';
import { ActivityIndicator, Animated, LayoutChangeEvent, LayoutRectangle, View, ViewProps } from 'react-native';
import {
  GestureEvent,
  HandlerStateChangeEvent,
  PanGestureHandler,
  PanGestureHandlerEventPayload,
  PinchGestureHandler,
  PinchGestureHandlerEventPayload,
  State,
  TapGestureHandler,
  TapGestureHandlerEventPayload,
} from 'react-native-gesture-handler';
import { combineLatestWith, filter, map, mapTo, tap, withLatestFrom } from 'rxjs';
import {
  useAnimatedEvent,
  useEventObservable,
  useObserver,
  useStateBehavior,
  useSubscriber,
  useTailwind,
  useValueObservable,
} from '../hooks';
import OCVImage from '../native/OCVImage';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  initialScale?: PhotoScale;
  photo?: Photo | null;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(
  ({ initialScale = 'FitToScreen', onLayout, photo, ...props }, forwardedRef) => {
    const offset = React.useRef({ x: 0, y: 0 });
    const photoSize = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));
    const translation = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));

    const lastScale = React.useRef(1);
    const baseScale = React.useRef(new Animated.Value(1));
    const pinchScale = React.useRef(new Animated.Value(1));
    const scale = Animated.multiply(baseScale.current, pinchScale.current);

    const onPanGestureEvent = useAnimatedEvent<GestureEvent<PanGestureHandlerEventPayload>>(
      [{ nativeEvent: { translationX: translation.current.x, translationY: translation.current.y } }],
      { useNativeDriver: false },
    );
    const onPinchGestureEvent = useAnimatedEvent<GestureEvent<PinchGestureHandlerEventPayload>>(
      [{ nativeEvent: { scale: pinchScale.current } }],
      { useNativeDriver: false },
    );

    const tw = useTailwind();
    const photo$ = useValueObservable(photo);
    const photoScale$ = useStateBehavior(initialScale);
    const showActivityIndicator$ = useStateBehavior(true);

    const [loadStart$, emitLoadStart] = useEventObservable<void>();
    const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
    useObserver(loadStart$.pipe(mapTo(true)), showActivityIndicator$);
    useObserver(postProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);

    const viewSize$ = useStateBehavior({ height: 0, width: 0 });
    const photoSize$ = useStateBehavior({ height: photo?.height || 0, width: photo?.width || 0 });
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
        combineLatestWith(photo$, photoScale$),
        map(toImageSize),
      ),
      photoSize$,
    );
    useSubscriber(
      photoSize$,
      React.useCallback(
        ({ height, width }) => {
          Animated.timing(photoSize.current, {
            toValue: { x: width, y: height },
            duration: 300,
            useNativeDriver: false,
          }).start();
        },
        [photoSize],
      ),
    );

    const [panGestureState$, emitPanGestureState] =
      useEventObservable<HandlerStateChangeEvent<PanGestureHandlerEventPayload>>();
    useSubscriber(
      panGestureState$.pipe(
        filter(byActiveGestureStates),
        map(event => event.nativeEvent),
        withLatestFrom(viewSize$, photoSize$),
      ),
      React.useCallback(updateTranslateValueXY, []),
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

    const [pinchGestureState$, emitPinchGestureState] =
      useEventObservable<HandlerStateChangeEvent<PinchGestureHandlerEventPayload>>();
    useSubscriber(
      pinchGestureState$.pipe(
        filter(byActiveGestureStates),
        map(event => event.nativeEvent.scale),
      ),
      React.useCallback(updateScaleValue, []),
    );

    const [tapGestureState$, emitTapGestureState] =
      useEventObservable<HandlerStateChangeEvent<TapGestureHandlerEventPayload>>();
    useObserver(
      tapGestureState$.pipe(
        filter(byActiveGestureStates),
        withLatestFrom(photoScale$),
        map(([, photoScale]) => (photoScale === 'FitToScreen' ? 1 : 'FitToScreen')),
        tap(photoScale => {
          if (photoScale === 'FitToScreen') {
            translation.current.setOffset({ x: 0, y: 0 });
            translation.current.setValue({ x: 0, y: 0 });
            offset.current.x = offset.current.y = 0;
          }
        }),
      ),
      photoScale$,
    );

    const tapGestureHandlerRef = React.useRef();
    const panGestureHandlerRef = React.useRef();
    const pinchGestureHandlerRef = React.useRef();

    return (
      <View onLayout={emitLayoutChange} ref={forwardedRef} {...props}>
        <TapGestureHandler
          minPointers={1}
          numberOfTaps={2}
          onHandlerStateChange={emitTapGestureState}
          ref={tapGestureHandlerRef}
        >
          <Animated.View>
            <PinchGestureHandler
              onGestureEvent={onPinchGestureEvent}
              onHandlerStateChange={emitPinchGestureState}
              ref={pinchGestureHandlerRef}
            >
              <Animated.View>
                <PanGestureHandler
                  enabled={panGestureEnabled$.value}
                  maxPointers={1}
                  onGestureEvent={onPanGestureEvent}
                  onHandlerStateChange={emitPanGestureState}
                  ref={panGestureHandlerRef}
                  simultaneousHandlers={[pinchGestureHandlerRef, tapGestureHandlerRef]}
                >
                  <Animated.View
                    style={[
                      { height: photoSize.current.y, width: photoSize.current.x },
                      { transform: [{ scale }, { translateX }, { translateY }] },
                    ]}
                  >
                    {photo && (
                      <OCVImage
                        effects={['grayscale']}
                        onLoadStart={emitLoadStart}
                        onPostProcessEnd={emitPostProcessEnd}
                        resizeMode="contain"
                        showOriginalImage
                        source={photo}
                        style={tw`flex-1`}
                      />
                    )}
                  </Animated.View>
                </PanGestureHandler>
              </Animated.View>
            </PinchGestureHandler>
          </Animated.View>
        </TapGestureHandler>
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

    function updateScaleValue(value: number) {
      lastScale.current *= value;
      baseScale.current.setValue(lastScale.current);
      pinchScale.current.setValue(1);
    }

    function updateTranslateValueXY(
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

      offset.current.x += translationX;
      offset.current.y += translationY;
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

function byActiveGestureStates<T>(event: HandlerStateChangeEvent<T>) {
  return event.nativeEvent.oldState === State.ACTIVE;
}

function toViewSize(layoutEvent: LayoutChangeEvent) {
  return {
    height: layoutEvent.nativeEvent.layout.height,
    width: layoutEvent.nativeEvent.layout.width,
  };
}

function toImageSize(args: [LayoutRectangle, Photo | null | undefined, PhotoScale | undefined]) {
  const [{ height: viewHeight, width: viewWidth }, photo, scale = 1] = args;
  const { height = 0, width = 0 } = photo || {};
  switch (scale) {
    case 'FitToScreen':
      return { height: viewHeight, width: viewWidth };

    default:
      return { height: height * scale, width: width * scale };
  }
}

function toTrueIfPhotoSizeIsGreaterThanViewSize(
  args: [{ height: number; width: number }, { height: number; width: number }],
) {
  const [{ height: viewHeight, width: viewWidth }, { height: photoHeight, width: photoWidth }] = args;
  return photoHeight > viewHeight || photoWidth > viewWidth;
}
