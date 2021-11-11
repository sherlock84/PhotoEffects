import React from 'react';
import {
  ActivityIndicator,
  Animated,
  GestureResponderEvent,
  LayoutChangeEvent,
  TransformsStyle,
  View,
  ViewProps,
} from 'react-native';
import { Button } from 'react-native-elements';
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
import { filter, map, mapTo, mergeWith, withLatestFrom } from 'rxjs';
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

const { multiply: mul, subtract: sub, parallel, timing, Value, ValueXY } = Animated;

export interface PhotoEditorProps extends ViewProps {
  photo?: Photo | null;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(({ onLayout, photo, ...props }, forwardedRef) => {
  const viewSize$ = useBehaviorSubject({ height: 0, width: 0 });
  const [layoutChange$, emitLayoutChange] = useEventObservable<LayoutChangeEvent>(
    React.useCallback(event => onLayout?.(event), [onLayout]),
  );
  useSubscriber(
    layoutChange$.pipe(map(toViewSize)),
    viewSize$,
    React.useCallback(({ width, height }) => {
      focalXY.current.setValue({ x: width / 2, y: height / 2 });
    }, []),
  );

  /// Pan gesture handling ///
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

  /// Pinch gesture handling ///
  const scale$ = useBehaviorSubject(1);
  const scaleBase = React.useRef(new Value(1));
  const scalePinch = React.useRef(new Value(1));
  const focalXY = React.useRef(new ValueXY());
  useSubscriber(
    scale$,
    React.useCallback(value => {
      scaleBase.current.setValue(value);
      scalePinch.current.setValue(1);
    }, []),
  );
  const onPinchGestureEvent = useAnimatedEvent<GestureEvent<PinchGestureHandlerEventPayload>>(
    [{ nativeEvent: { focalX: focalXY.current.x, focalY: focalXY.current.y, scale: scalePinch.current } }],
    { useNativeDriver: true },
  );
  const [pinchGestureState$, emitPinchGestureState] = useEventObservable<PinchGestureEvent>();
  useSubscriber(
    pinchGestureState$.pipe(
      filter(event => event.nativeEvent.oldState === State.ACTIVE && event.nativeEvent.state === State.END),
      withLatestFrom(translate$, viewSize$.pipe(map(({ height, width }) => ({ x: width / 2, y: height / 2 }))), scale$),
      // prettier-ignore
      map(([
        { nativeEvent: { focalX, focalY, scale } },
        { x: translateX, y: translateY },
        { x: originX, y: originY },
        currentScale,
      ]) => ({
        x: translateX - ((originX - focalX) * (1 - scale)) / (scale * currentScale),
        y: translateY - ((originY - focalY) * (1 - scale)) / (scale * currentScale),
      })),
    ),
    translate$,
  );
  useSubscriber(
    pinchGestureState$.pipe(
      filter(byActiveGestureStates),
      map(event => event.nativeEvent.scale * scale$.value),
    ),
    scale$,
  );

  /// Tap gesture handling ///
  const [, emitTapGestureState] = useEventObservable<TapGestureEvent>();

  /// Other functionalities ///

  const tw = useTailwind();
  const showActivityIndicator$ = useStateBehavior(false);

  const [loadStart$, emitLoadStart] = useEventObservable<void>();
  const [loadEnd$, emitLoadEnd] = useEventObservable<void>();
  const [postProcessStart$, emitPostProcessStart] = useEventObservable<void>();
  const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
  useSubscriber(loadStart$.pipe(mergeWith(postProcessStart$), mapTo(true)), showActivityIndicator$);
  useSubscriber(loadEnd$.pipe(mergeWith(postProcessEnd$), mapTo(false)), showActivityIndicator$);

  const tapGestureHandlerRef = React.useRef();
  const panGestureHandlerRef = React.useRef();
  const pinchGestureHandlerRef = React.useRef();

  const photoHeight = photo?.height || 0;
  const photoWidth = photo?.width || 0;
  const style = [
    {
      position: 'absolute' as const,
      left: (viewSize$.value.width - photoWidth) / 2,
      top: (viewSize$.value.height - photoHeight) / 2,
      height: photoHeight,
      width: photoWidth,
    },
    {
      transform: computeTransform(
        viewSize$.value.width,
        viewSize$.value.height,
        focalXY.current.x,
        focalXY.current.y,
        scaleBase.current,
        scalePinch.current,
        translateXY.current.x,
        translateXY.current.y,
      ),
    },
  ];

  const actionBarAutoWidth$ = useStateBehavior(0);
  const [actionBarLayout$, emitActionBarLayout] = useEventObservable<LayoutChangeEvent>();
  useSubscriber(actionBarLayout$.pipe(map(event => event.nativeEvent.layout.width)), actionBarAutoWidth$);

  const [resetView$, emitResetView] = useEventObservable<GestureResponderEvent>();
  useSubscriber(
    resetView$.pipe(withLatestFrom(viewSize$)),
    React.useCallback(
      ([, { height, width }]) => {
        translateXY.current.flattenOffset();
        parallel([
          timing(translateXY.current.x, {
            useNativeDriver: true,
            toValue: 0,
          }),
          timing(translateXY.current.y, {
            useNativeDriver: true,
            toValue: 0,
          }),
          timing(scaleBase.current, { useNativeDriver: true, toValue: 1 }),
          timing(scalePinch.current, { useNativeDriver: true, toValue: 1 }),
          timing(focalXY.current, { useNativeDriver: true, toValue: { x: width / 2, y: height / 2 } }),
        ]).start(() => {
          translate$.next({ x: 0, y: 0 });
          scale$.next(1);
        });
      },
      [scale$, translate$],
    ),
  );

  return (
    <View style={tw`flex-1`}>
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
                simultaneousHandlers={tapGestureHandlerRef}
              >
                <Animated.View style={style}>
                  {photo && (
                    <OCVImage
                      onLoadEnd={emitLoadEnd}
                      onLoadStart={emitLoadStart}
                      onPostProcessEnd={emitPostProcessEnd}
                      onPostProcessStart={emitPostProcessStart}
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
      <View
        onLayout={emitActionBarLayout}
        style={[
          tw`absolute bottom-0 left-1/2 mb-4 flex-row items-center justify-center`,
          { transform: [{ translateX: -actionBarAutoWidth$.value / 2 }] },
        ]}
      >
        <Button
          buttonStyle={tw`w-12 h-12`}
          containerStyle={tw`dark:bg-dark bg-white bg-opacity-60 border border-opacity-20 dark:border-white border-black rounded-full`}
          icon={{ name: 'refresh-outline', size: 24, type: 'ionicon' }}
          onPress={emitResetView}
          type="clear"
        />
      </View>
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
});

export default React.memo(PhotoEditor);

function byActiveGestureStates<T>(event: HandlerStateChangeEvent<T>) {
  return event.nativeEvent.oldState === State.ACTIVE;
}

function computeTransform(
  viewWidth: number,
  viewHeight: number,
  focalX: number | Animated.Value | Animated.AnimatedInterpolation,
  focalY: number | Animated.Value | Animated.AnimatedInterpolation,
  scaleBase: number | Animated.Value | Animated.AnimatedInterpolation,
  scalePinch: number | Animated.Value | Animated.AnimatedInterpolation,
  translateX: number | Animated.Value | Animated.AnimatedInterpolation,
  translateY: number | Animated.Value | Animated.AnimatedInterpolation,
): Animated.WithAnimatedValue<TransformsStyle['transform']> {
  const halfVW = viewWidth / 2;
  const halfVH = viewHeight / 2;
  return [
    { translateX: mul(-1, sub(halfVW, focalX)) },
    { translateY: mul(-1, sub(halfVH, focalY)) },
    { scale: scalePinch },
    { translateX: mul(1, sub(halfVW, focalX)) },
    { translateY: mul(1, sub(halfVH, focalY)) },
    { scale: scaleBase },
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
