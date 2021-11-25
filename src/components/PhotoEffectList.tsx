import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollViewProps, Switch, Text, View } from 'react-native';
import { Button, ListItem, ListItemProps } from 'react-native-elements';
import {
  PanGestureHandler,
  PanGestureHandlerGestureEvent,
  ScrollView,
  TouchableOpacity,
} from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedGestureHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useTailwind } from '../hooks';
import availableEffects from './EffectSpecs';

export interface EffectListProps extends ScrollViewProps {
  onItemAdded?: (value: PhotoEffect) => void;
  onItemChange?: (value: Partial<PhotoEffect>, index: number) => void;
  onItemOpen?: (value: PhotoEffect, index: number) => void;
  onItemRemoved?: (value: PhotoEffect, index: number) => void;
  value?: PhotoEffect[];
}

const EffectList: React.FC<EffectListProps> = ({
  onItemAdded,
  onItemChange,
  onItemOpen,
  onItemRemoved,
  value = [],
  ...props
}) => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <ScrollView {...props}>
      <InUseSectionHeader isEmpty={value.length === 0} />
      {value.length > 0 && (
        <View style={tw`dark:border-white/10 border-black/10 overflow-hidden rounded-lg border items-stretch`}>
          {value.map((item, index) => (
            <PhotoEffectListItem
              key={item.id}
              activeOpacity={(!item.optionsScreenRoute && 1.0) || 0.9}
              bottomDivider={index < value.length - 1}
              deleteButtonLabel={t('Delete')}
              editable
              removable
              onChange={values => onItemChange?.(values, index)}
              onPress={() => onItemOpen?.(item, index)}
              onRemove={() => onItemRemoved?.(item, index)}
              opacity={0.4}
              underlayOpacity={0.1}
              {...item}
            />
          ))}
        </View>
      )}
      <AvailableSectionHeader />
      <View style={tw`dark:border-white/10 border-black/10 overflow-hidden rounded-lg border items-stretch`}>
        {availableEffects.map((item, index) => (
          <PhotoEffectListItem
            key={index}
            activeOpacity={0.8}
            bottomDivider={index < availableEffects.length - 1}
            onPress={() =>
              onItemAdded?.({ ...item, enabled: true, id: `${item.name}-${Date.now()}`, options: item.defaultOptions })
            }
            opacity={0.4}
            showEffectHelperText
            underlayOpacity={0.1}
            {...item}
          />
        ))}
      </View>
    </ScrollView>
  );
};

export default React.memo(EffectList);

interface PhotoEffectListItem extends ListItemProps, Omit<PhotoEffect, 'id'> {
  deleteButtonLabel?: string;
  editable?: boolean;
  onChange?: (values: Partial<PhotoEffect>) => void;
  onPress?: () => void;
  onRemove?: () => void;
  opacity?: number;
  removable?: boolean;
  showEffectHelperText?: boolean;
  underlayOpacity?: number;
}

const PhotoEffectListItem: React.FC<PhotoEffectListItem> = ({
  activeOpacity,
  bottomDivider,
  deleteButtonLabel,
  editable,
  enabled,
  name,
  onChange,
  onPress,
  onRemove,
  opacity = 1,
  options,
  optionsScreenRoute,
  removable = false,
  showEffectHelperText,
  topDivider,
  underlayOpacity = 1,
  ...props
}) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const sharedTranslateX = useSharedValue(0);
  const sharedOpacity = useSharedValue(1);
  const sharedHalfWidth = useSharedValue(0);
  const panGestuerEvent = useAnimatedGestureHandler<PanGestureHandlerGestureEvent, { originX: number }>(
    {
      onStart(_, context) {
        context.originX = sharedTranslateX.value;
      },
      onActive(event, context) {
        sharedTranslateX.value = context.originX + event.translationX;
        if (sharedTranslateX.value < 0) {
          sharedTranslateX.value = 0;
        }
      },
      onEnd(event) {
        if (event.translationX < sharedHalfWidth.value / 2) {
          sharedTranslateX.value = withTiming(0, { duration: 300 });
          return;
        }
        if (event.velocityX > sharedHalfWidth.value && event.translationX > sharedHalfWidth.value) {
          sharedTranslateX.value = withTiming(sharedHalfWidth.value * 2 + 1, { duration: 300 });
          sharedOpacity.value = withTiming(0, { duration: 300 }, () => onRemove && runOnJS(onRemove)());
        } else {
          sharedTranslateX.value = withTiming(sharedHalfWidth.value / 2, { duration: 300 });
        }
      },
    },
    [onRemove],
  );
  const animatedListItemStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: sharedTranslateX.value }],
  }));
  const animatedButtonStyle = useAnimatedStyle(() => ({
    opacity: sharedOpacity.value,
    width: sharedTranslateX.value >= 0 ? sharedTranslateX.value : 0,
  }));
  const handlePress = React.useCallback(() => onPress?.(), [onPress]);
  const handleSwitchChange = React.useCallback((value: boolean) => onChange?.({ enabled: value }), [onChange]);
  return (
    <View
      onLayout={e => (sharedHalfWidth.value = e.nativeEvent.layout.width / 2)}
      style={[tw`bg-transparent flex-row flex-nowrap`]}
    >
      {removable && (
        <Animated.View style={[tw`absolute top-0 left-0 bottom-0`, animatedButtonStyle]}>
          <Button
            buttonStyle={tw`min-h-full`}
            containerStyle={tw`flex-1 top-0 left-0 bottom-0 bg-red-600/${opacity * 100} rounded-none`}
            title={deleteButtonLabel}
            titleProps={{ ellipsizeMode: 'clip', numberOfLines: 1 }}
            titleStyle={tw`text-white`}
            type="clear"
            onPress={onRemove}
          />
        </Animated.View>
      )}
      <PanGestureHandler enabled={removable} onGestureEvent={panGestuerEvent}>
        <Animated.View style={[tw`bg-transparent flex-1 flex-row flex-nowrap`, animatedListItemStyle]}>
          <ListItem
            activeOpacity={activeOpacity}
            containerStyle={tw.style(
              'dark:bg-black bg-white dark:border-white/10 border-black/10',
              `bg-opacity-${opacity * 100}`,
              bottomDivider && 'border-b',
              topDivider && 'border-t',
            )}
            hasTVPreferredFocus={false}
            style={tw`flex-1`}
            tvParallaxProperties
            underlayColor={
              tw.prefixMatch('dark')
                ? tw.color(`bg-white/${underlayOpacity * 100}`)
                : tw.color(`bg-black/${underlayOpacity * 100}`)
            }
            onPress={(!removable && handlePress) || undefined}
            {...props}
          >
            {editable && <Switch value={enabled || false} onValueChange={handleSwitchChange} />}
            <ListItem.Content style={tw`bg-transparent`}>
              <ListItem.Title ellipsizeMode="clip" numberOfLines={1} style={tw`dark:text-white text-black`}>
                {t(name)}
              </ListItem.Title>
              {showEffectHelperText && (
                <ListItem.Subtitle style={tw`dark:text-white/80 text-black/80 mt-2 text-xs`}>
                  {t(`${name}_HelperText`)}
                </ListItem.Subtitle>
              )}
            </ListItem.Content>
            {options && options.valuePreviewAsText && (
              <Text style={tw`dark:text-white/80 text-black/80`}>{options.valuePreviewAsText}</Text>
            )}
            {editable && optionsScreenRoute && (
              <TouchableOpacity onPress={handlePress} style={tw`dark:bg-white/10 bg-black/10 rounded-full`}>
                <ListItem.Chevron
                  activeOpacity={activeOpacity}
                  name="chevron-forward"
                  size={24}
                  color={tw.prefixMatch('dark') ? tw.color('text-white') : tw.color('text-black')}
                  style={tw`w-[32px] h-[32px] justify-center items-center`}
                  type="ionicon"
                  tvParallaxProperties
                />
              </TouchableOpacity>
            )}
          </ListItem>
        </Animated.View>
      </PanGestureHandler>
    </View>
  );
};

const InUseSectionHeader: React.FC<{ isEmpty: boolean }> = ({ isEmpty }) => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <>
      <ListItem containerStyle={tw`-ml-2 bg-transparent`} hasTVPreferredFocus={false} tvParallaxProperties>
        <ListItem.Content>
          <ListItem.Title style={tw`dark:text-white text-black`}>{t('InUse')}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      {!isEmpty && (
        <View style={tw`px-2 pb-4 bg-transparent`}>
          <Text style={tw`dark:text-white/80 text-black/80`}>{t('InUseEffectListHelperText')}</Text>
        </View>
      )}
      {isEmpty && (
        <View style={tw`p-4 bg-transparent`}>
          <Text style={tw`dark:text-white/80 text-black/80`}>{t('NoEffectsInUse')}</Text>
        </View>
      )}
    </>
  );
};

const AvailableSectionHeader: React.FC = () => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <>
      <ListItem containerStyle={tw`-ml-2 bg-transparent`} hasTVPreferredFocus={false} tvParallaxProperties>
        <ListItem.Content>
          <ListItem.Title style={tw`dark:text-white text-black`}>{t('Available')}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      <View style={tw`px-2 pb-4 bg-transparent`}>
        <Text style={tw`dark:text-white/80 text-black/80`}>{t('AvailableEffectListHelperText')}</Text>
      </View>
    </>
  );
};
