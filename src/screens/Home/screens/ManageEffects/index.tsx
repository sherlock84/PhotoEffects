import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { useTailwind } from '../../../../hooks';
import MainScreen from './Main';

const ManageEffectsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { t: et } = useTranslation('effects');
  const tw = useTailwind();
  const transparency = 80; // TODO: Read from Settings
  return (
    <Stack.Navigator
      screenOptions={{
        contentStyle: tw`flex-1 dark:bg-black/${transparency} bg-white/${transparency}`,
        headerBackTitleVisible: false,
      }}
    >
      <Stack.Screen name="Main" component={MainScreen} options={{ title: t('ManageEffects') }} />
      <Stack.Screen
        name="Options"
        component={View}
        options={({ route }) => ({ title: t('EffectOptions', { name: et(route.params.effect.name) }) })}
      />
    </Stack.Navigator>
  );
};

export default React.memo(ManageEffectsScreen);

const Stack = createNativeStackNavigator<ManageEffectsRoutes>();
