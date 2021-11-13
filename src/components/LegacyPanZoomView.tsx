import React from 'react';
import { Animated, LayoutChangeEvent, ViewProps } from 'react-native';
import {
  PanGestureHandler,
  PanGestureHandlerStateChangeEvent,
  PinchGestureHandler,
  PinchGestureHandlerStateChangeEvent,
  State,
  TapGestureHandler,
  TapGestureHandlerStateChangeEvent,
} from 'react-native-gesture-handler';

export interface PanZoomViewProps extends ViewProps {
  disableDoubleTapZoom?: boolean;
  disablePan?: boolean;
  disableZoom?: boolean;
  doubleTapZoomFactor?: number;
  objectHeight?: number;
  objectWidth?: number;
}

const { event, multiply: mul, parallel, subtract: sub, timing, Value, ValueXY } = Animated;

class LegacyPanZoomView extends React.PureComponent<PanZoomViewProps> {
  static defaultProps: PanZoomViewProps = {
    disableDoubleTapZoom: false,
    disablePan: false,
    disableZoom: false,
    doubleTapZoomFactor: 1.25,
  };

  private readonly _focalXY = new ValueXY();
  private readonly _scaleBase = new Value(1);
  private readonly _scalePinch = new Value(1);
  private readonly _translateXY = new ValueXY({ x: 0, y: 0 });
  private _scale = 1;
  private _translate = { x: 0, y: 0 };
  private _viewportHeight = 0;
  private _viewportWidth = 0;

  constructor(props: PanZoomViewProps) {
    super(props);
  }

  panAndZoomTo(x: number, y: number, zoomFactor: number, animated = true, duration = 300) {
    const translationX = this.translate.x + (this._originX - x) / this.scale;
    const translationY = this.translate.y + (this._originY - y) / this.scale;
    if (!animated) {
      this.translate = { x: translationX, y: translationY };
      this.scale *= zoomFactor;
      this._focalXY.setValue({ x, y });
      return;
    }

    this._translateXY.flattenOffset();
    parallel([
      timing(this._translateXY.x, { duration, useNativeDriver: true, toValue: translationX }),
      timing(this._translateXY.y, { duration, useNativeDriver: true, toValue: translationY }),
      timing(this._scaleBase, { duration, useNativeDriver: true, toValue: this.scale * zoomFactor }),
      timing(this._scalePinch, { duration, useNativeDriver: true, toValue: 1 }),
      timing(this._focalXY, { duration, useNativeDriver: true, toValue: { x, y } }),
    ]).start(() => {
      this.translate = { x: translationX, y: translationY };
      this.scale *= zoomFactor;
      this._focalXY.setValue({ x, y });
    });
  }

  resetViewport(animated = true, duration = 300) {
    this.panAndZoomTo(
      this._originX + this.translate.x * this.scale,
      this._originY + this.translate.y * this.scale,
      1 / this.scale,
      animated,
      duration,
    );
  }

  render() {
    const style = [
      {
        position: 'absolute' as const,
        left: (this._viewportWidth - this._objectWidth) / 2,
        top: (this._viewportHeight - this._objectHeight) / 2,
        height: this._objectHeight,
        width: this._objectWidth,
      },
      {
        transform: [
          { translateX: mul(-1, sub(this._originX, this._focalXY.x)) },
          { translateY: mul(-1, sub(this._originY, this._focalXY.y)) },
          { scale: this._scalePinch },
          { translateX: mul(1, sub(this._originX, this._focalXY.x)) },
          { translateY: mul(1, sub(this._originY, this._focalXY.y)) },
          { scale: this._scaleBase },
          { translateX: this._translateXY.x },
          { translateY: this._translateXY.y },
        ],
      },
    ];

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { onLayout, ...props } = this.props;

    return (
      <TapGestureHandler minPointers={1} numberOfTaps={2} onHandlerStateChange={this._handleTapGestureStateChange}>
        <Animated.View onLayout={this._handleLayoutChange} {...props}>
          <PinchGestureHandler
            onGestureEvent={this._handlePinchGestureEvent}
            onHandlerStateChange={this._handlePinchGestureStateChange}
          >
            <Animated.View>
              <PanGestureHandler
                maxPointers={1}
                onGestureEvent={this._handlePanGestureEvent}
                onHandlerStateChange={this._handlePanGestureStateChange}
              >
                <Animated.View style={style}>{this.props.children}</Animated.View>
              </PanGestureHandler>
            </Animated.View>
          </PinchGestureHandler>
        </Animated.View>
      </TapGestureHandler>
    );
  }

  get scale() {
    return this._scale;
  }
  set scale(value: number) {
    if (value !== this._scale) {
      this._scale = value;
      this._scaleBase.setValue(this._scale);
      this._scalePinch.setValue(1);
    }
  }

  get translate() {
    return this._translate;
  }
  set translate(value: { x: number; y: number }) {
    if (value !== this._translate) {
      this._translate = value;
      this._translateXY.setOffset(this._translate);
      this._translateXY.setValue({ x: 0, y: 0 });
    }
  }

  private get _objectHeight() {
    return this.props.objectHeight || 0;
  }

  private get _objectWidth() {
    return this.props.objectWidth || 0;
  }

  private get _originX() {
    return this._viewportWidth / 2;
  }

  private get _originY() {
    return this._viewportHeight / 2;
  }

  private readonly _handleLayoutChange = (e: LayoutChangeEvent) => {
    this._viewportHeight = e.nativeEvent.layout.height;
    this._viewportWidth = e.nativeEvent.layout.width;
    this._focalXY.setValue({ x: this._originX, y: this._originY });

    this.props.onLayout?.(e);
  };

  private readonly _handlePanGestureEvent = event(
    [{ nativeEvent: { translationX: this._translateXY.x, translationY: this._translateXY.y } }],
    { useNativeDriver: true },
  );

  private readonly _handlePanGestureStateChange = (e: PanGestureHandlerStateChangeEvent) => {
    if (e.nativeEvent.oldState === State.ACTIVE && !this.props.disablePan) {
      this.translate = {
        x: this._translate.x + e.nativeEvent.translationX,
        y: this._translate.y + e.nativeEvent.translationY,
      };
    }
  };

  private readonly _handlePinchGestureEvent = event(
    [{ nativeEvent: { focalX: this._focalXY.x, focalY: this._focalXY.y, scale: this._scalePinch } }],
    { useNativeDriver: true },
  );

  private readonly _handlePinchGestureStateChange = (e: PinchGestureHandlerStateChangeEvent) => {
    if (e.nativeEvent.oldState === State.ACTIVE && !this.props.disableZoom) {
      const { focalX, focalY, scale } = e.nativeEvent;
      if (e.nativeEvent.state === State.END) {
        this.translate = {
          x: this._translate.x - ((this._originX - focalX) * (1 - scale)) / (scale * this._scale),
          y: this._translate.y - ((this._originY - focalY) * (1 - scale)) / (scale * this._scale),
        };
      }
      this.scale *= scale;
    }
  };

  private readonly _handleTapGestureStateChange = (e: TapGestureHandlerStateChangeEvent) => {
    if (e.nativeEvent.oldState === State.ACTIVE && !this.props.disableDoubleTapZoom) {
      this.panAndZoomTo(e.nativeEvent.x, e.nativeEvent.y, this.props.doubleTapZoomFactor || 1.25);
    }
  };
}

export default LegacyPanZoomView;
