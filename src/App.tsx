import { DarkTheme, DefaultTheme, NavigationContainer } from '@react-navigation/native';
import React from 'react';
import { I18nextProvider } from 'react-i18next';
import { StatusBar, useColorScheme } from 'react-native';
import { ThemeProvider } from 'react-native-elements';
import { gestureHandlerRootHOC } from 'react-native-gesture-handler';
import { Provider } from 'react-redux';
import i18n from './i18n';
import LaunchScreen from './native/LaunchScreen';
import AppNavigator from './screens';
import store from './store';

const App = () => {
  const navigationTheme = useNavigationTheme();
  const isDarkMode = useColorScheme() === 'dark';

  React.useEffect(() => {
    LaunchScreen.hide();
  }, []);

  return (
    <Provider store={store}>
      <I18nextProvider i18n={i18n}>
        <StatusBar animated barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
        <NavigationContainer theme={navigationTheme}>
          <ThemeProvider>
            <AppNavigator />
          </ThemeProvider>
        </NavigationContainer>
      </I18nextProvider>
    </Provider>
  );
};

export default gestureHandlerRootHOC(App);

function useNavigationTheme() {
  const isDarkMode = useColorScheme() === 'dark';
  return isDarkMode ? DarkTheme : DefaultTheme;
}
