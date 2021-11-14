import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button } from 'react-native-elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTailwind } from '../../../../hooks';
import BlurOptionsScreen from './BlurOptions';
import MainScreen from './Main';

const ManageEffectsScreen: React.FC = () => {
  const { bottom: safeAreaBottom = 0, left: safeAreaLeft = 0, right: safeAreaRight = 0 } = useSafeAreaInsets();
  const { t } = useTranslation();
  const { t: et } = useTranslation('effects');
  const tw = useTailwind();
  const transparency = 80; // TODO: Read from Settings

  return (
    <View style={tw.style('flex-1', `pb-[${safeAreaBottom}] pl-[${safeAreaLeft}] pr-[${safeAreaRight}]`)}>
      <Stack.Navigator
        screenOptions={{
          contentStyle: tw`flex-1 dark:bg-black/${transparency} bg-white/${transparency}`,
          headerBackTitleVisible: false,
        }}
      >
        <Stack.Screen
          name="Main"
          component={MainScreen}
          options={({ navigation }) => ({
            headerRight: ({ tintColor }) => (
              <Button
                onPress={() => navigation.goBack()}
                title={t('Done')}
                titleStyle={{ color: color(tintColor) }}
                type="clear"
              />
            ),
            title: t('ManageEffects'),
          })}
        />
        <Stack.Screen
          name="BlurOptions"
          component={BlurOptionsScreen}
          options={({ route }) => ({ title: t('EffectOptions', { name: et(route.params.effect.name) }) })}
        />
      </Stack.Navigator>
    </View>
  );
};

export default React.memo(ManageEffectsScreen);

const Stack = createNativeStackNavigator<ManageEffectsRoutes>();

function color(tintColor?: string) {
  return tintColor?.replace(/\s/g, '');
}
