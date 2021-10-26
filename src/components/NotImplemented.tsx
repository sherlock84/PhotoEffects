import React from 'react';
import { useTranslation } from 'react-i18next';
import { StyleSheet, Text, TextStyle, View, ViewStyle } from 'react-native';
import tw from 'twrnc';
import { useAdaptiveBackgroundColor, useAdaptiveColor } from '../hooks';

const NotImplemented: React.FC = () => {
  const { t } = useTranslation();
  const backgroundColor = useAdaptiveBackgroundColor();
  const color = useAdaptiveColor();

  return (
    <View style={StyleSheet.compose<ViewStyle>(tw`flex-1 items-center justify-center`, { backgroundColor })}>
      <Text style={StyleSheet.compose<TextStyle>(tw`text-center w-1/2`, { color })}>{t('NotImplemented')}</Text>
    </View>
  );
};

export default React.memo(NotImplemented);
