import React from 'react';
import { ActivityIndicator, View, ViewProps } from 'react-native';
import { Button, ButtonProps } from 'react-native-elements';
import { map, mapTo, mergeWith } from 'rxjs';
import { useEventObservable, useStateBehavior, useSubscriber, useTailwind } from '../hooks';
import OCVImage from '../native/OCVImage';
import GestureAwareView from './GestureAwareView';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  photo?: Photo | null;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(({ photo, style, ...props }, forwardedRef) => {
  const tw = useTailwind();
  const showActivityIndicator$ = useStateBehavior(false);

  const [loadStart$, emitLoadStart] = useEventObservable<void>();
  const [loadEnd$, emitLoadEnd] = useEventObservable<void>();
  const [postProcessStart$, emitPostProcessStart] = useEventObservable<void>();
  const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
  useSubscriber(loadStart$.pipe(mergeWith(postProcessStart$), mapTo(true)), showActivityIndicator$);
  useSubscriber(loadEnd$.pipe(mergeWith(postProcessEnd$), mapTo(false)), showActivityIndicator$);

  const gestureAwareView = React.useRef<GestureAwareView>(null);
  const resetView = React.useCallback(() => {
    gestureAwareView.current?.resetViewport();
  }, []);

  return (
    <View ref={forwardedRef} style={[tw`flex-1`, style]} {...props}>
      <GestureAwareView
        objectHeight={photo?.height}
        objectWidth={photo?.width}
        ref={gestureAwareView}
        style={tw`flex-1`}
      >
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
      </GestureAwareView>
      <BottomToolBar>
        <ToolBarButton iconName="refresh-outline" onPress={resetView} type="clear" />
      </BottomToolBar>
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

const BottomToolBar: React.FC<React.PropsWithChildren<ViewProps>> = ({
  children,
  onLayout = () => undefined,
  style,
  ...props
}) => {
  const tw = useTailwind();
  const actionBarAutoWidth$ = useStateBehavior(0);
  const [actionBarLayout$, emitActionBarLayout] = useEventObservable(onLayout);
  useSubscriber(actionBarLayout$.pipe(map(event => event.nativeEvent.layout.width)), actionBarAutoWidth$);

  return (
    <View
      onLayout={emitActionBarLayout}
      style={[
        tw`absolute bottom-0 left-1/2 mb-4 flex-row items-center justify-center`,
        { transform: [{ translateX: -actionBarAutoWidth$.value / 2 }] },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
};

const ToolBarButton: React.FC<Omit<ButtonProps, 'icon'> & { iconName?: string; iconType?: string }> = ({
  iconName,
  iconType = 'ionicon',
  ...props
}) => {
  const tw = useTailwind();
  return (
    <Button
      buttonStyle={tw`w-12 h-12`}
      containerStyle={tw`dark:bg-black/60 bg-white/60 border dark:border-white/20 border-black/20 rounded-full`}
      icon={{
        name: iconName,
        color: tw.prefixMatch('dark') ? tw.color('white/80') : tw.color('black/80'),
        size: 24,
        type: iconType,
      }}
      type="clear"
      {...props}
    />
  );
};
