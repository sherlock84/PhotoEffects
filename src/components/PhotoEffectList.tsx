import React from 'react';
import { useTranslation } from 'react-i18next';
import { Switch, Text, View, ViewProps } from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import { ScrollView, TouchableOpacity } from 'react-native-gesture-handler';
import { useTailwind } from '../hooks';

export interface EffectListProps extends ViewProps {
  onItemAdded?: (value: PhotoEffect) => void;
  onItemChange?: (value: Partial<PhotoEffect>, index: number) => void;
  onItemRemoved?: (value: PhotoEffect, index: number) => void;
  value?: PhotoEffect[];
}

const EffectList: React.FC<EffectListProps> = ({ onItemAdded, onItemChange, value = [], ...props }) => (
  <ScrollView>
    <View {...props}>
      <InUseSectionHeader isEmpty={value.length === 0} />
      {value.map((item, index) => (
        <PhotoEffectListItem
          isFirst={index === 0}
          isLast={index === value.length - 1}
          key={index}
          onChange={values => onItemChange?.(values, index)}
          showSwitch
          {...item}
        />
      ))}
      <AvailableSectionHeader />
      {availableEffects.map((item, index) => (
        <PhotoEffectListItem
          isFirst={index === 0}
          isLast={index === availableEffects.length - 1}
          key={index}
          onPress={() => onItemAdded?.(item)}
          {...item}
        />
      ))}
    </View>
  </ScrollView>
);

export default React.memo(EffectList);

const availableEffects: Array<PhotoEffect> = [{ configurable: false, name: 'grayscale' }];

const PhotoEffectListItem: React.FC<
  PhotoEffect &
    ListItemProps & {
      isFirst?: boolean;
      isLast?: boolean;
      onChange?: (values: Partial<PhotoEffect>) => void;
      showSwitch?: boolean;
    }
> = ({ configurable, descriptionKey, enabled, isFirst, isLast, name, onChange, options, showSwitch, ...props }) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const handleSwitchChange = React.useCallback((value: boolean) => onChange?.({ enabled: value }), [onChange]);
  return (
    <ListItem
      activeOpacity={0.8}
      Component={TouchableOpacity}
      containerStyle={tw.style(
        'dark:bg-black bg-white dark:border-white/10 border-black/10 border-b border-l border-r',
        { 'border-t rounded-tl-lg rounded-tr-lg': isFirst || false },
        { 'rounded-bl-lg rounded-br-lg': isLast || false },
      )}
      hasTVPreferredFocus={false}
      tvParallaxProperties
      {...props}
    >
      {showSwitch && <Switch value={enabled || false} onValueChange={handleSwitchChange} />}
      <ListItem.Content>
        <ListItem.Title style={tw`dark:text-white text-black`}>{t(name)}</ListItem.Title>
        {descriptionKey && (
          <ListItem.Subtitle style={tw`dark:text-white text-black`}>{t(descriptionKey)}</ListItem.Subtitle>
        )}
      </ListItem.Content>
      {options && options.valuePreviewAsText && (
        <Text style={tw`dark:text-white/50 text-black/50`}>{options.valuePreviewAsText}</Text>
      )}
      {configurable && <ListItem.Chevron tvParallaxProperties />}
    </ListItem>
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
