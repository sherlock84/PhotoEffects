import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { useAdaptiveBackgroundColor, useAdaptiveColor, useTailwind } from '../hooks';

const NotImplemented: React.FC = () => {
  const tw = useTailwind();
  const { t } = useTranslation();
  const backgroundColor = useAdaptiveBackgroundColor();
  const color = useAdaptiveColor();

  return (
    <View style={[tw`flex-1 items-center justify-center`, { backgroundColor }]}>
      <Text style={[tw`text-center w-2/3`, { color }]}>{t('NotImplemented')}</Text>
    </View>
  );
};

export default React.memo(NotImplemented);
