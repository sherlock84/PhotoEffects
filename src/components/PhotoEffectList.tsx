import React from 'react';
import { useTranslation } from 'react-i18next';
import { GestureResponderEvent, ScrollViewProps, Switch, Text, View } from 'react-native';
import { Button, ListItem, ListItemProps } from 'react-native-elements';
import { ScrollView } from 'react-native-gesture-handler';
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
        <View style={tw`dark:border-white/10 border-black/10 overflow-hidden rounded-lg border`}>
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
              {...item}
            />
          ))}
        </View>
      )}
      <AvailableSectionHeader />
      <View style={tw`dark:border-white/10 border-black/10 overflow-hidden rounded-lg border`}>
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
  onPress?: (event: GestureResponderEvent) => void;
  onRemove?: () => void;
  opacity?: number;
  removable?: boolean;
  showEffectHelperText?: boolean;
  underlayOpacity?: number;
}

const PhotoEffectListItem: React.FC<PhotoEffectListItem> = ({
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
  removable,
  showEffectHelperText,
  topDivider,
  underlayOpacity = 1,
  ...props
}) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const handlePress = React.useCallback((event: GestureResponderEvent) => onPress?.(event), [onPress]);
  const handleSwitchChange = React.useCallback((value: boolean) => onChange?.({ enabled: value }), [onChange]);
  const ListItemComponent = removable ? ListItem.Swipeable : ListItem;
  return (
    <ListItemComponent
      containerStyle={tw.style(
        `dark:bg-black/${opacity * 100} bg-white/${opacity * 100} dark:border-white/10 border-black/10`,
        bottomDivider && 'border-b',
        topDivider && 'border-t',
      )}
      hasTVPreferredFocus={false}
      leftContent={
        <Button
          buttonStyle={tw`min-h-full`}
          containerStyle={tw`bg-red-600 rounded-none`}
          title={deleteButtonLabel}
          titleStyle={tw`text-white`}
          type="clear"
          onPress={onRemove}
        />
      }
      tvParallaxProperties
      underlayColor={
        tw.prefixMatch('dark')
          ? tw.color(`bg-white/${underlayOpacity * 100}`)
          : tw.color(`bg-black/${underlayOpacity * 100}`)
      }
      onPress={handlePress}
      {...props}
    >
      {editable && <Switch value={enabled || false} onValueChange={handleSwitchChange} />}
      <ListItem.Content style={tw`bg-transparent`}>
        <ListItem.Title style={tw`dark:text-white text-black`}>{t(name)}</ListItem.Title>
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
        <ListItem.Chevron name="chevron-forward" size={24} type="ionicon" tvParallaxProperties />
      )}
    </ListItemComponent>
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
