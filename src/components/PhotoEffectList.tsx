import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  SectionList,
  SectionListData,
  SectionListProps,
  SectionListRenderItemInfo,
  Switch,
  Text,
  View,
} from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { useTailwind } from '../hooks';

export interface EffectListProps extends Omit<SectionListProps<PhotoEffect, PhotoEffectSection>, 'sections'> {
  onChange?: (value: PhotoEffect[]) => void;
  value?: PhotoEffect[];
}

const EffectList: React.FC<EffectListProps> = ({ value = [], ...props }) => {
  const [selectedEffects] = React.useState(value);
  const sections = React.useMemo(
    () => [{ headerKey: 'InUse' as const, data: selectedEffects }, availableEffects],
    [selectedEffects],
  );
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
  data: [{ configurable: false, name: 'grayscale' }],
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

const PhotoEffectListItem: React.FC<
  PhotoEffect &
    ListItemProps & {
      isFirst?: boolean;
      isLast?: boolean;
      showSwitch?: boolean;
    }
> = ({ configurable, descriptionKey, enabled, isFirst, isLast, name, options, showSwitch, ...props }) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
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
      {showSwitch && <Switch value={enabled || false} />}
      <ListItem.Content>
        <ListItem.Title style={tw`dark:text-white text-black`}>{t(name)}</ListItem.Title>
        {descriptionKey && (
          <ListItem.Subtitle style={tw`dark:text-white text-black`}>{t(descriptionKey)}</ListItem.Subtitle>
        )}
      </ListItem.Content>
      {options && options.valueAsString && <Text>{options.valueAsString}</Text>}
      {configurable && <ListItem.Chevron tvParallaxProperties />}
    </ListItem>
  );
};

const PhotoListSectionHeader: React.FC<{ headerKey: 'InUse' | 'Available'; isEmpty: boolean }> = ({
  headerKey,
  isEmpty,
}) => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <View>
      <ListItem containerStyle={tw`-ml-2 bg-transparent`} hasTVPreferredFocus={false} tvParallaxProperties>
        <ListItem.Content>
          <ListItem.Title style={tw`dark:text-white text-black`}>{t(headerKey)}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      {isEmpty && <EmptySection />}
    </View>
  );
};

function renderItem({
  index,
  item,
  section: { data, headerKey },
}: SectionListRenderItemInfo<PhotoEffect, PhotoEffectSection>) {
  return (
    <PhotoEffectListItem
      isFirst={index === 0}
      isLast={index === data.length - 1}
      showSwitch={headerKey === 'InUse'}
      {...item}
    />
  );
}

function renderSectionHeader(info: { section: SectionListData<PhotoEffect, PhotoEffectSection> }) {
  return <PhotoListSectionHeader headerKey={info.section.headerKey} isEmpty={info.section.data.length === 0} />;
}
