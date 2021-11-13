import React from 'react';
import { useTranslation } from 'react-i18next';
import { GestureResponderEvent, ScrollViewProps, Switch, Text, View } from 'react-native';
import { Button, ListItem, ListItemProps } from 'react-native-elements';
import { ScrollView } from 'react-native-gesture-handler';
import availableEffects from '../effects.json';
import { useTailwind } from '../hooks';
import { OCVIntrisicImageEffects } from '../native/OCVImage';

export interface EffectListProps extends ScrollViewProps {
  onItemAdded?: (value: PhotoEffect) => void;
  onItemChange?: (value: Partial<PhotoEffect>, index: number) => void;
  onItemRemoved?: (value: PhotoEffect, index: number) => void;
  value?: PhotoEffect[];
}

const EffectList: React.FC<EffectListProps> = ({ onItemAdded, onItemChange, onItemRemoved, value = [], ...props }) => {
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
              bottomDivider={index < value.length - 1}
              deleteButtonLabel={t('Delete')}
              removable
              showSwitch
              onChange={values => onItemChange?.(values, index)}
              onRemove={() => onItemRemoved?.(item, index)}
              {...item}
            />
          ))}
        </View>
      )}
      <AvailableSectionHeader />
      <View style={tw`dark:border-white/10 border-black/10 overflow-hidden rounded-lg border`}>
        {availableEffects.map(({ name, ...item }, index) => (
          <PhotoEffectListItem
            key={`${name}-${index}`}
            bottomDivider={index < availableEffects.length - 1}
            name={name as keyof OCVIntrisicImageEffects}
            onPress={() =>
              onItemAdded?.({ ...item, id: `${name}-${Date.now()}`, name: name as keyof OCVIntrisicImageEffects })
            }
            {...item}
          />
        ))}
      </View>
    </ScrollView>
  );
};

export default React.memo(EffectList);

const PhotoEffectListItem: React.FC<
  Omit<PhotoEffect, 'id'> &
    ListItemProps & {
      deleteButtonLabel?: string;
      onChange?: (values: Partial<PhotoEffect>) => void;
      onPress?: (event: GestureResponderEvent) => void;
      onRemove?: () => void;
      removable?: boolean;
      showSwitch?: boolean;
    }
> = ({
  bottomDivider,
  configurable,
  deleteButtonLabel,
  descriptionKey,
  enabled,
  name,
  onChange,
  onPress,
  onRemove,
  options,
  removable,
  showSwitch,
  ...props
}) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const handlePress = React.useCallback((event: GestureResponderEvent) => onPress?.(event), [onPress]);
  const handleSwitchChange = React.useCallback((value: boolean) => onChange?.({ enabled: value }), [onChange]);
  const ListItemComponent = removable ? ListItem.Swipeable : ListItem;
  return (
    <ListItemComponent
      activeOpacity={0.9}
      containerStyle={tw.style(
        'dark:bg-black bg-white dark:border-white/10 border-black/10',
        bottomDivider && 'border-b',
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
      underlayColor={tw.prefixMatch('dark') ? tw.color('bg-white') : tw.color('bg-black')}
      onPress={handlePress}
      {...props}
    >
      {showSwitch && <Switch value={enabled || false} onValueChange={handleSwitchChange} />}
      <ListItem.Content style={tw`bg-transparent`}>
        <ListItem.Title style={tw`dark:text-white text-black`}>{t(name)}</ListItem.Title>
        {descriptionKey && (
          <ListItem.Subtitle style={tw`dark:text-white text-black`}>{t(descriptionKey)}</ListItem.Subtitle>
        )}
      </ListItem.Content>
      {options && (options as any).valuePreviewAsText && (
        <Text style={tw`dark:text-white/50 text-black/50`}>{(options as any).valuePreviewAsText}</Text>
      )}
      {configurable && <ListItem.Chevron tvParallaxProperties />}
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
          <ListItem.Title style={tw`dark:text-white/90 text-black/90`}>{t('InUse')}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      {!isEmpty && (
        <View style={tw`px-2 pb-4 bg-transparent`}>
          <Text style={tw`dark:text-white/50 text-black/50`}>{t('InUseEffectListHelperText')}</Text>
        </View>
      )}
      {isEmpty && (
        <View style={tw`p-4 bg-transparent`}>
          <Text style={tw`dark:text-white/50 text-black/50`}>{t('NoEffectsInUse')}</Text>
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
          <ListItem.Title style={tw`dark:text-white/90 text-black/90`}>{t('Available')}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      <View style={tw`px-2 pb-4 bg-transparent`}>
        <Text style={tw`dark:text-white/50 text-black/50`}>{t('AvailableEffectListHelperText')}</Text>
      </View>
    </>
  );
};
