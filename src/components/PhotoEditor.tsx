import React from 'react';
import { ActivityIndicator, Animated, LayoutChangeEvent, TransformsStyle, View, ViewProps } from 'react-native';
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
import { filter, map, mapTo } from 'rxjs';
import {
  useAnimatedEvent,
  useBehaviorSubject,
  useEventObservable,
  useStateBehavior,
  useSubscriber,
  useTailwind,
} from '../hooks';
import OCVImage from '../native/OCVImage';

export type PhotoScale = 'FitToScreen' | number;
const { divide: div, multiply: mul, Value, ValueXY } = Animated;

export interface PhotoEditorProps extends ViewProps {
  photo?: Photo | null;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(({ onLayout, photo, ...props }, forwardedRef) => {
  /**** Pan gesture handling ****/
  const translate$ = useBehaviorSubject({ x: 0, y: 0 });
  const translateXY = React.useRef(new ValueXY({ x: 0, y: 0 }));
  useSubscriber(
    translate$,
    React.useCallback(translate => {
      translateXY.current.setOffset(translate);
      translateXY.current.setValue({ x: 0, y: 0 });
    }, []),
  );
  const onPanGestureEvent = useAnimatedEvent<GestureEvent<PanGestureHandlerEventPayload>>(
    [{ nativeEvent: { translationX: translateXY.current.x, translationY: translateXY.current.y } }],
    { useNativeDriver: true },
  );
  const [panGestureState$, emitPanGestureState] = useEventObservable<PanGestureEvent>();
  useSubscriber(
    panGestureState$.pipe(
      filter(byActiveGestureStates),
      map(event => ({
        x: event.nativeEvent.translationX + translate$.value.x,
        y: event.nativeEvent.translationY + translate$.value.y,
      })),
    ),
    translate$,
  );

  /**** Pinch gesture handling ****/
  const scale$ = useBehaviorSubject(1);
  const baseScale = React.useRef(new Value(1));
  const pinchScale = React.useRef(new Value(1));
  useSubscriber(
    scale$,
    React.useCallback(value => {
      baseScale.current.setValue(value);
      pinchScale.current.setValue(1);
    }, []),
  );
  const scaleValue = React.useRef(mul(baseScale.current, pinchScale.current));
  const onPinchGestureEvent = useAnimatedEvent<GestureEvent<PinchGestureHandlerEventPayload>>(
    [{ nativeEvent: { scale: pinchScale.current } }],
    { useNativeDriver: true },
  );
  const [pinchGestureState$, emitPinchGestureState] = useEventObservable<PinchGestureEvent>();
  useSubscriber(
    pinchGestureState$.pipe(
      filter(byActiveGestureStates),
      map(event => event.nativeEvent.scale * scale$.value),
    ),
    scale$,
  );

  const tw = useTailwind();
  const showActivityIndicator$ = useStateBehavior(true);

  const [loadStart$, emitLoadStart] = useEventObservable<void>();
  const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
  useSubscriber(loadStart$.pipe(mapTo(true)), showActivityIndicator$);
  useSubscriber(postProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);

  const viewSize$ = useBehaviorSubject({ height: 0, width: 0 });
  const [layoutChange$, emitLayoutChange] = useEventObservable<LayoutChangeEvent>(
    React.useCallback(event => onLayout?.(event), [onLayout]),
  );
  useSubscriber(layoutChange$.pipe(map(toViewSize)), viewSize$);

  const [tapGestureState$, emitTapGestureState] = useEventObservable<TapGestureEvent>();
  useSubscriber(
    tapGestureState$.pipe(filter(byActiveGestureStates)),
    React.useCallback(() => {
      translate$.next({ x: 0, y: 0 });
      scale$.next(1);
    }, [scale$, translate$]),
  );

  const tapGestureHandlerRef = React.useRef();
  const panGestureHandlerRef = React.useRef();
  const pinchGestureHandlerRef = React.useRef();

  const photoHeight = React.useMemo(() => photo?.height || 0, [photo]);
  const photoWidth = React.useMemo(() => photo?.width || 0, [photo]);
  const style = [
    { position: 'absolute' as const, left: 0, top: 0, height: photoHeight, width: photoWidth },
    {
      transform: computeTransform(
        photoWidth,
        photoHeight,
        viewSize$.value.width,
        viewSize$.value.height,
        scaleValue.current,
        translateXY.current.x,
        translateXY.current.y,
      ),
    },
  ];

  return (
    <TapGestureHandler
      minPointers={1}
      numberOfTaps={2}
      onHandlerStateChange={emitTapGestureState}
      ref={tapGestureHandlerRef}
    >
      <Animated.View onLayout={emitLayoutChange} ref={forwardedRef} {...props}>
        <PinchGestureHandler
          onGestureEvent={onPinchGestureEvent}
          onHandlerStateChange={emitPinchGestureState}
          ref={pinchGestureHandlerRef}
        >
          <Animated.View>
            <PanGestureHandler
              maxPointers={1}
              onGestureEvent={onPanGestureEvent}
              onHandlerStateChange={emitPanGestureState}
              ref={panGestureHandlerRef}
              simultaneousHandlers={pinchGestureHandlerRef}
            >
              <Animated.View style={style}>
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
        {showActivityIndicator$.value && (
          <View style={tw`absolute inset-0 items-center justify-center`}>
            <ActivityIndicator
              color={tw.prefixMatch('dark') ? 'black' : 'white'}
              size="large"
              style={tw`rounded-lg p-2 dark:bg-white/25 bg-black/25`}
            />
          </View>
        )}
      </Animated.View>
    </TapGestureHandler>
  );
});

export default React.memo(PhotoEditor);

function byActiveGestureStates<T>(event: HandlerStateChangeEvent<T>) {
  return event.nativeEvent.oldState === State.ACTIVE;
}

function computeTransform(
  photoWidth: number,
  photoHeight: number,
  viewWidth: number,
  viewHeight: number,
  scale: Animated.Value | Animated.AnimatedInterpolation,
  translateX: Animated.Value | Animated.AnimatedInterpolation,
  translateY: Animated.Value | Animated.AnimatedInterpolation,
): Animated.WithAnimatedValue<TransformsStyle['transform']> {
  return [
    { translateX: -photoWidth / 2 },
    { translateY: -photoHeight / 2 },
    { scale },
    { translateX: div(viewWidth / 2, scale) },
    { translateY: div(viewHeight / 2, scale) },
    { translateX },
    { translateY },
  ];
}

function toViewSize(layoutEvent: LayoutChangeEvent) {
  return {
    height: layoutEvent.nativeEvent.layout.height,
    width: layoutEvent.nativeEvent.layout.width,
  };
}

type PanGestureEvent = HandlerStateChangeEvent<PanGestureHandlerEventPayload>;
type PinchGestureEvent = HandlerStateChangeEvent<PinchGestureHandlerEventPayload>;
type TapGestureEvent = HandlerStateChangeEvent<TapGestureHandlerEventPayload>;
