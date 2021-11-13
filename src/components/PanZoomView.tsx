import React, { useImperativeHandle } from 'react';
import { ViewProps } from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
  PinchGestureHandler,
  PinchGestureHandlerGestureEvent,
  TapGestureHandler,
} from 'react-native-gesture-handler';
import Animated, {
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useEventObservable, useSubscriber, useValueObservable } from '../hooks';

export interface PanZoomViewProps extends ViewProps {
  objectHeight?: number;
  objectWidth?: number;
}

export interface PanZoomViewHandle {
  panZoomTo(x: number, y: number, zoomFactor: number, animated?: boolean, duration?: number): void;
  resetView(): void;
}

const PanZoomView = React.forwardRef<PanZoomViewHandle, PanZoomViewProps>(
  ({ children, objectHeight = 0, objectWidth = 0, onLayout, ...props }, forwardedRef) => {
    const width = useSharedValue(objectWidth);
    const height = useSharedValue(objectHeight);
    useSubscriber(
      useValueObservable(objectHeight),
      React.useCallback(value => (height.value = value), [height]),
    );
    useSubscriber(
      useValueObservable(objectWidth),
      React.useCallback(value => (width.value = value), [width]),
    );

    const centerX = useSharedValue(0);
    const centerY = useSharedValue(0);
    const translateX = useSharedValue(0);
    const translateY = useSharedValue(0);
    const focalX = useSharedValue(0);
    const focalY = useSharedValue(0);
    const scale = useSharedValue(1);
    const scaleBase = useSharedValue(1);
    const animatedStyle = useAnimatedStyle(() => ({
      position: 'absolute' as const,
      left: centerX.value - width.value / 2,
      top: centerY.value - height.value / 2,
      height: height.value,
      width: width.value,
      transform: [
        { translateX: -(centerX.value - focalX.value) },
        { translateY: -(centerY.value - focalY.value) },
        { scale: scale.value },
        { translateX: centerX.value - focalX.value },
        { translateY: centerY.value - focalY.value },
        { scale: scaleBase.value },
        { translateX: translateX.value },
        { translateY: translateY.value },
      ],
    }));

    const panGestureEvent = useAnimatedGestureHandler<PanGestureHandlerGestureEvent, PanContext>({
      onStart(_, context) {
        context.originX = translateX.value;
        context.originY = translateY.value;
      },
      onActive(event, context) {
        translateX.value = context.originX + event.translationX;
        translateY.value = context.originY + event.translationY;
      },
    });

    const pinchGestureEvent = useAnimatedGestureHandler<PinchGestureHandlerGestureEvent>({
      onStart(event) {
        focalX.value = event.focalX;
        focalY.value = event.focalY;
      },
      onActive(event) {
        scale.value = event.scale;
      },
      onEnd(event) {
        translateX.value -= ((centerX.value - focalX.value) * (1 - event.scale)) / (event.scale * scaleBase.value);
        translateY.value -= ((centerY.value - focalY.value) * (1 - event.scale)) / (event.scale * scaleBase.value);
        scaleBase.value *= event.scale;
        scale.value = 1;
        focalX.value = centerX.value;
        focalY.value = centerY.value;
      },
    });

    const [, emitLayout] = useEventObservable(
      React.useCallback(
        event => {
          centerX.value = event.nativeEvent.layout.width / 2;
          centerY.value = event.nativeEvent.layout.height / 2;
        },
        [centerX, centerY],
      ),
      onLayout,
    );

    const panZoomTo = React.useCallback(
      (x: number, y: number, zoomFactor: number, animated = true, duration = 300) => {
        const translationX = translateX.value + (centerX.value - x) / scaleBase.value;
        const translationY = translateY.value + (centerY.value - y) / scaleBase.value;
        if (!animated) {
          translateX.value = translationX;
          translateY.value = translationY;
          scaleBase.value *= zoomFactor;
          scale.value = 1;
          focalX.value = x;
          focalY.value = y;
        } else {
          translateX.value = withTiming(translationX, { duration });
          translateY.value = withTiming(translationY, { duration });
          scaleBase.value = withTiming(scaleBase.value * zoomFactor, { duration });
          scale.value = withTiming(1, { duration });
          focalX.value = withTiming(x, { duration });
          focalY.value = withTiming(y, { duration });
        }
      },
      [centerX, centerY, focalX, focalY, scale, scaleBase, translateX, translateY],
    );
    const resetView = React.useCallback(
      (animated = true, duration = 300) =>
        panZoomTo(
          centerX.value + translateX.value * scaleBase.value,
          centerY.value + translateY.value * scaleBase.value,
          1 / scaleBase.value,
          animated,
          duration,
        ),
      [centerX, centerY, translateX, translateY, scaleBase, panZoomTo],
    );

    useImperativeHandle(
      forwardedRef,
      () => ({
        panZoomTo,
        resetView,
      }),
      [panZoomTo, resetView],
    );

    return (
      <TapGestureHandler>
        <Animated.View onLayout={emitLayout} {...props}>
          <PinchGestureHandler onGestureEvent={pinchGestureEvent}>
            <Animated.View>
              <PanGestureHandler onGestureEvent={panGestureEvent}>
                <Animated.View style={animatedStyle}>{children}</Animated.View>
              </PanGestureHandler>
            </Animated.View>
          </PinchGestureHandler>
        </Animated.View>
      </TapGestureHandler>
    );
  },
);

export default React.memo(PanZoomView);

type PanContext = {
  originX: number;
  originY: number;
};
