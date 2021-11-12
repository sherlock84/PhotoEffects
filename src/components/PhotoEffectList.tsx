import React from 'react';
import { useTranslation } from 'react-i18next';
import { SectionList, SectionListData, SectionListProps, SectionListRenderItem, Text, View } from 'react-native';
import { ListItem } from 'react-native-elements';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useTailwind } from '../hooks';

export interface EffectListProps extends Omit<SectionListProps<PhotoEffect, PhotoEffectSection>, 'sections'> {
  onChange?: (value: PhotoEffect[]) => void;
  value?: PhotoEffect[];
}

const EffectList: React.FC<EffectListProps> = ({ onChange = () => undefined, value = [], ...props }) => {
  const { t } = useTranslation();
  const tw = useTailwind();
  const renderItem = React.useCallback<SectionListRenderItem<PhotoEffect, PhotoEffectSection>>(
    ({ index, item, section: { data } }) => (
      <PhotoEffectListItem isFirst={index === 0} isLast={index === data.length - 1} {...item} />
    ),
    [],
  );
  const renderSectionHeader = React.useCallback(
    (info: { section: SectionListData<PhotoEffect, PhotoEffectSection> }) => (
      <>
        <ListItem containerStyle={tw`-ml-2 bg-transparent`} hasTVPreferredFocus={false} tvParallaxProperties>
          <ListItem.Content>
            <ListItem.Title style={tw`dark:text-white text-black`}>{t(info.section.headerKey)}</ListItem.Title>
          </ListItem.Content>
        </ListItem>
        {info.section.data.length === 0 && <EmptySection />}
      </>
    ),
    [t, tw],
  );
  const sections = React.useMemo(() => [{ headerKey: 'InUse' as const, data: value }, availableEffects], [value]);
  return (
    <SectionList<PhotoEffect, PhotoEffectSection>
      renderItem={renderItem}
      renderSectionHeader={renderSectionHeader}
      sections={sections}
      {...props}
    />
  );
};

export default EffectList;

const availableEffects: SectionListData<PhotoEffect, PhotoEffectSection> = {
  headerKey: 'Available' as const,
  data: [{ name: 'grayscale' }],
};

const EmptySection: React.FC = () => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <View style={tw`p-4 bg-transparent`}>
      <Text style={tw`dark:text-white/50 text-black/50`}>{t('NoEffectsInUse')}</Text>
    </View>
  );
};

interface PhotoEffectListItem extends PhotoEffect {
  isFirst: boolean;
  isLast: boolean;
}

const PhotoEffectListItem: React.FC<PhotoEffectListItem> = ({ descriptionKey, isFirst, isLast, name }) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  return (
    <ListItem
      activeOpacity={0.8}
      Component={TouchableOpacity}
      containerStyle={tw.style(
        'dark:bg-black bg-white dark:border-white/10 border-black/10 border-b border-l border-r',
        { 'border-t rounded-tl-lg rounded-tr-lg': isFirst },
        { 'rounded-bl-lg rounded-br-lg': isLast },
      )}
      hasTVPreferredFocus={false}
      tvParallaxProperties
    >
      <ListItem.Content>
        <ListItem.Title style={tw`dark:text-white text-black`}>{t(name)}</ListItem.Title>
        {descriptionKey && (
          <ListItem.Subtitle style={tw`dark:text-white text-black`}>{t(descriptionKey)}</ListItem.Subtitle>
        )}
      </ListItem.Content>
    </ListItem>
  );
};
