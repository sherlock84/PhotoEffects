import React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, Modal, SafeAreaView, StyleSheet, View, ViewProps } from 'react-native';
import { Button, ButtonProps, ListItem } from 'react-native-elements';
import { map, mapTo, mergeWith } from 'rxjs';
import { useEventObservable, useStateBehavior, useSubscriber, useTailwind } from '../hooks';
import OCVImage from '../native/OCVImage';
import { useAppDispatch, useAppSelector } from '../store';
import {
  addEffect,
  clearViewState,
  removeEffect,
  selectEffects,
  selectNativeEffects,
  updateEffect,
} from '../store/PhotoEditor';
import PanZoomView, { PanZoomViewHandle } from './PanZoomView';
import PhotoEffectList from './PhotoEffectList';

export type PhotoScale = 'FitToScreen' | number;

export interface PhotoEditorProps extends ViewProps {
  photo?: Photo | null;
  transparency?: number;
  transparencyHeader?: number;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(
  ({ photo, style, transparency = 80, transparencyHeader = 90, ...props }, forwardedRef) => {
    const { t } = useTranslation();
    const tw = useTailwind();
    const showActivityIndicator$ = useStateBehavior(false);
    const showEffectList$ = useStateBehavior(false);

    const [loadStart$, emitLoadStart] = useEventObservable<void>();
    const [loadEnd$, emitLoadEnd] = useEventObservable<void>();
    const [postProcessStart$, emitPostProcessStart] = useEventObservable<void>();
    const [postProcessEnd$, emitPostProcessEnd] = useEventObservable<void>();
    useSubscriber(loadStart$.pipe(mergeWith(postProcessStart$), mapTo(true)), showActivityIndicator$);
    useSubscriber(loadEnd$.pipe(mergeWith(postProcessEnd$), mapTo(false)), showActivityIndicator$);

    const panZoomView = React.useRef<PanZoomViewHandle>(null);
    const resetView = React.useCallback(() => {
      panZoomView.current?.resetView();
    }, []);

    const dispatch = useAppDispatch();
    const effects = useAppSelector(selectEffects);
    const nativeEffects = useAppSelector(selectNativeEffects);
    const hideEffectList = React.useCallback(() => showEffectList$.next(false), [showEffectList$]);
    const showEffectList = React.useCallback(() => showEffectList$.next(true), [showEffectList$]);
    const dispatchAddEffect = React.useCallback((effect: PhotoEffect) => dispatch(addEffect({ effect })), [dispatch]);
    const dispatchClearViewState = React.useCallback(() => dispatch(clearViewState()), [dispatch]);
    const dispatchRemoveEffect = React.useCallback(
      (effect: PhotoEffect, index: number) => dispatch(removeEffect({ effect, index })),
      [dispatch],
    );
    const dispatchUpdateEffect = React.useCallback(
      (effect: Partial<PhotoEffect>, index: number) => dispatch(updateEffect({ effect, index })),
      [dispatch],
    );

    React.useEffect(() => {
      dispatchClearViewState();
    }, [dispatchClearViewState]);

    return (
      <View ref={forwardedRef} style={[tw`flex-1`, style]} {...props}>
        <PanZoomView ref={panZoomView} objectHeight={photo?.height} objectWidth={photo?.width} style={tw`flex-1`}>
          {photo && (
            <OCVImage
              effects={nativeEffects}
              onLoadEnd={emitLoadEnd}
              onLoadStart={emitLoadStart}
              onPostProcessEnd={emitPostProcessEnd}
              onPostProcessStart={emitPostProcessStart}
              resizeMode="contain"
              showOriginalImage={!showEffectList$.value}
              source={photo}
              style={StyleSheet.absoluteFill}
            />
          )}
        </PanZoomView>
        <Modal animationType="slide" transparent presentationStyle="overFullScreen" visible={showEffectList$.value}>
          <SafeAreaView style={tw`flex-1 dark:bg-black/${transparency} bg-white/${transparency}`}>
            <ListItem
              containerStyle={tw`dark:bg-black/${transparencyHeader} bg-white/${transparencyHeader}`}
              hasTVPreferredFocus={false}
              tvParallaxProperties
            >
              <ListItem.Content>
                <ListItem.Title style={tw`ml-2 font-bold dark:text-white/90 text-black/90`}>
                  {t('ManageEffects')}
                </ListItem.Title>
              </ListItem.Content>
              <Button onPress={hideEffectList} title={t('Done')} type="clear" />
            </ListItem>
            <PhotoEffectList
              onItemAdded={dispatchAddEffect}
              onItemChange={dispatchUpdateEffect}
              onItemRemoved={dispatchRemoveEffect}
              style={tw`flex-1 px-5 mb-5 bg-transparent`}
              value={effects}
            />
          </SafeAreaView>
        </Modal>
        {!showEffectList$.value && (
          <BottomToolBar>
            <ToolBarButton iconName="refresh-outline" onPress={resetView} />
            <ToolBarButton iconName="list-outline" onPress={showEffectList} />
          </BottomToolBar>
        )}
        {showActivityIndicator$.value && !showEffectList$.value && (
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
      containerStyle={tw`mx-1 dark:bg-black/60 bg-white/60 border dark:border-white/20 border-black/20 rounded-full`}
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
