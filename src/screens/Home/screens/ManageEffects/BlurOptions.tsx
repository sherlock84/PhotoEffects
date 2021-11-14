import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useTailwind } from '../../../../hooks';

const BlurOptionsScreen: React.FC = () => {
  const tw = useTailwind();
  return <View style={StyleSheet.absoluteFill} />;
};

export default BlurOptionsScreen;
