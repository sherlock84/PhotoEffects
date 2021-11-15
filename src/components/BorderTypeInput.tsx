import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, View, ViewProps } from 'react-native';
import { ListItem } from 'react-native-elements';
import { useTailwind } from '../hooks';
import { BorderType, BorderTypeNames, BorderTypes } from '../native/OCVImage';

export interface BorderTypeInputProps extends ViewProps {
  disabledOptions?: Array<keyof typeof BorderTypes>;
  excludedOptions?: Array<keyof typeof BorderTypes>;
  value?: BorderType;
  onChange?: (value?: BorderType) => void;
}

const BorderTypeInput: React.FC<BorderTypeInputProps> = ({
  disabledOptions = [],
  excludedOptions = [],
  onChange,
  value,
  ...props
}) => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  return (
    <View {...props}>
      {Object.keys(BorderTypeNames)
        .filter(borderType => !excludedOptions.includes(BorderTypeNames[Number(borderType)]))
        .map(borderType => (
          <ListItem
            key={borderType}
            containerStyle={tw.style(
              'flex-wrap p-5 border-b',
              { 'bg-transparent border-black/10 dark:border-white/10': Number(borderType) !== value },
              { 'dark:bg-white/20 bg-black/20 border-black/20 dark:border-white/20': Number(borderType) === value },
            )}
            disabled={disabledOptions.includes(BorderTypeNames[Number(borderType)])}
            disabledStyle={tw`opacity-40`}
            hasTVPreferredFocus
            tvParallaxProperties
            underlayColor={tw.prefixMatch('dark') ? tw.color('bg-white/20') : tw.color('bg-black/20')}
            onPress={() => onChange?.(Number(borderType))}
          >
            <ListItem.Content>
              <ListItem.Title style={tw`dark:text-white/80 text-black/80`}>
                {t(BorderTypeNames[Number(borderType)])}
              </ListItem.Title>
            </ListItem.Content>
            <ListItem.Title style={[styles.mono, tw`dark:text-white/80 text-black/80`]}>
              {BorderTypeNames[Number(borderType)]}
            </ListItem.Title>
            <ListItem.Subtitle style={[tw`pt-5 text-black/50 dark:text-white/50`, styles.flexBasisFull]}>
              {t(`${BorderTypeNames[Number(borderType)]}_HelperText`)}
            </ListItem.Subtitle>
          </ListItem>
        ))}
    </View>
  );
};

export default React.memo(BorderTypeInput);

const styles = StyleSheet.create({
  flexBasisFull: { flexBasis: '100%' },
  mono: { fontFamily: 'Courier' },
});
