import { ColorValue, Platform, PlatformColor, useColorScheme } from 'react-native';

export default function useAdaptiveBackgroundColor() {
  const darkMode = useColorScheme() === 'dark';
  return Platform.select<ColorValue>({
    android: darkMode
      ? PlatformColor('@color/background_material_dark')
      : PlatformColor('@color/background_material_light'),

    ios: PlatformColor('systemBackground'),
  });
}
