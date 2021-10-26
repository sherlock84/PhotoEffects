import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { useColorScheme } from 'react-native';
import tw, { useDeviceContext } from 'twrnc';
import i18n from './i18n';
import LaunchScreen from './native/LaunchScreen';
import AppNavigator from './screens';

const App = () => {
  useDeviceContext(tw);
  const navigationTheme = useNavigationTheme();

  React.useEffect(() => {
    LaunchScreen.hide();
  }, []);

  return (
    <I18nextProvider i18n={i18n}>
      <NavigationContainer theme={navigationTheme}>
        <AppNavigator />
      </NavigationContainer>
    </I18nextProvider>
  );
};

export default App;

function useNavigationTheme() {
  const isDarkMode = useColorScheme() === 'dark';
  return isDarkMode ? DarkTheme : DefaultTheme;
}
