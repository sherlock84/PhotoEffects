import React from 'react';
import { ActivityIndicator, Animated, LayoutChangeEvent, View, ViewProps } from 'react-native';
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
  useObserver,
  useStateBehavior,
  useSubscriber,
  useTailwind,
} from '../hooks';
import OCVImage from '../native/OCVImage';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  photo?: Photo | null;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(({ onLayout, photo, ...props }, forwardedRef) => {
  /**** Pan gesture handling ****/
  const translate$ = useBehaviorSubject({ x: 0, y: 0 });
  const translateValueXY = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));
  useSubscriber(
    translate$,
    React.useCallback(translate => {
      translateValueXY.current.setOffset(translate);
      translateValueXY.current.setValue({ x: 0, y: 0 });
    }, []),
  );
  const onPanGestureEvent = useAnimatedEvent<GestureEvent<PanGestureHandlerEventPayload>>(
    [{ nativeEvent: { translationX: translateValueXY.current.x, translationY: translateValueXY.current.y } }],
    { useNativeDriver: true },
  );
  const [panGestureState$, emitPanGestureState] =
    useEventObservable<HandlerStateChangeEvent<PanGestureHandlerEventPayload>>();
  useObserver(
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
  const baseScaleValue = React.useRef(new Animated.Value(1));
  const pinchScaleValue = React.useRef(new Animated.Value(1));
  useSubscriber(
    scale$,
    React.useCallback(value => {
      baseScaleValue.current.setValue(value);
      pinchScaleValue.current.setValue(1);
    }, []),
  );
  const scaleValue = React.useRef(Animated.multiply(baseScaleValue.current, pinchScaleValue.current));
  const pinchFocalValueXY = React.useRef(new Animated.ValueXY({ x: 0, y: 0 }));
  const onPinchGestureEvent = useAnimatedEvent<GestureEvent<PinchGestureHandlerEventPayload>>(
    [
      {
        nativeEvent: {
          scale: pinchScaleValue.current,
          focalX: pinchFocalValueXY.current.x,
          focalY: pinchFocalValueXY.current.y,
        },
      },
    ],
    { useNativeDriver: true },
  );
  const [pinchGestureState$, emitPinchGestureState] =
    useEventObservable<HandlerStateChangeEvent<PinchGestureHandlerEventPayload>>();
  useObserver(
    pinchGestureState$.pipe(
      filter(byActiveGestureStates),
      map(event => event.nativeEvent.scale * scale$.value),
    ),
    scale$,
  );
  // useObserver(
  //   pinchGestureState$.pipe(
  //     filter(byActiveGestureStates),
  //     map(event => ({
  //       x: event.nativeEvent.focalX + translate$.value.x,
  //       y: event.nativeEvent.focalY + translate$.value.y,
  //     })),
  //   ),
  //   translate$,
  // );

  const tw = useTailwind();
  const showActivityIndicator$ = useStateBehavior(true);

  const [loadStart$, emitLoadStart] = useEventObservable<void>();
  const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
  useObserver(loadStart$.pipe(mapTo(true)), showActivityIndicator$);
  useObserver(postProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);

  const viewSize$ = useBehaviorSubject({ height: 0, width: 0 });
  const [layoutChange$, emitLayoutChange] = useEventObservable(
    React.useCallback<Required<ViewProps>['onLayout']>(event => onLayout?.(event), [onLayout]),
  );
  useObserver(layoutChange$.pipe(map(toViewSize)), viewSize$);

  const [tapGestureState$, emitTapGestureState] =
    useEventObservable<HandlerStateChangeEvent<TapGestureHandlerEventPayload>>();

  const tapGestureHandlerRef = React.useRef();
  const panGestureHandlerRef = React.useRef();
  const pinchGestureHandlerRef = React.useRef();

  const photoHeight = React.useMemo(() => photo?.height || 0, [photo]);
  const photoWidth = React.useMemo(() => photo?.width || 0, [photo]);
  const style = React.useMemo(
    () => [
      { position: 'absolute' as const, left: 0, top: 0, height: photoHeight, width: photoWidth },
      {
        transform: [
          { translateX: pinchFocalValueXY.current.x },
          { translateY: pinchFocalValueXY.current.y },
          { translateX: Animated.divide(Animated.multiply(photoWidth, Animated.add(scaleValue.current, -1)), 2) },
          { translateY: Animated.divide(Animated.multiply(photoHeight, Animated.add(scaleValue.current, -1)), 2) },
          { scale: scaleValue.current },
          { translateX: -viewSize$.value.width / 2 },
          { translateY: -viewSize$.value.height / 2 },
          { translateX: Animated.multiply(-1, pinchFocalValueXY.current.x) },
          { translateY: Animated.multiply(-1, pinchFocalValueXY.current.y) },
          { translateX: translateValueXY.current.x },
          { translateY: translateValueXY.current.y },
        ],
      },
    ],
    [photoHeight, photoWidth, viewSize$.value],
  );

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
                maxPointers={1}
                onGestureEvent={onPanGestureEvent}
                onHandlerStateChange={emitPanGestureState}
                ref={panGestureHandlerRef}
                simultaneousHandlers={[pinchGestureHandlerRef, tapGestureHandlerRef]}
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
});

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
