import React from 'react';
import { I18nextProvider } from 'react-i18next';
import i18n from './i18n';
import LaunchScreen from './native/LaunchScreen';

const App = () => {
  React.useEffect(() => {
    LaunchScreen.hide();
  }, []);
  return <I18nextProvider i18n={i18n} />;
};

export default App;
