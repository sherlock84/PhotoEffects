import { ColorValue, Platform, PlatformColor, useColorScheme } from 'react-native';

export default function useAdaptiveColor() {
  const darkMode = useColorScheme() === 'dark';
  return Platform.select<ColorValue>({
    android: darkMode
      ? PlatformColor('@color/foreground_material_dark')
      : PlatformColor('@color/foreground_material_light'),
    ios: darkMode ? PlatformColor('lightTextColor') : PlatformColor('darkTextColor'),
  });
}
