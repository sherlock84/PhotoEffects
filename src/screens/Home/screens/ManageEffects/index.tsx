import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Platform } from 'react-native';
import { Button } from 'react-native-elements';
import { useTailwind } from '../../../../hooks';
import { useModalHeaderTransparencyConfig, useModalTransparencyConfig } from '../../../../store';
import { usePhotoEffects } from '../../../../store/PhotoEditor';
import BilateralFilterOptionsScreen from './BilateralFilterOptions';
import BilateralFilterOptionsBorderTypePickerScreen from './BilateralFilterOptionsBorderTypePicker';
import BlurOptionsScreen from './BlurOptions';
import BlurOptionsBorderTypePickerScreen from './BlurOptionsBorderTypePicker';
import BoxFilterOptionsScreen from './BoxFilterOptions';
import BoxFilterOptionsBorderTypePickerScreen from './BoxFilterOptionsBorderTypePicker';
import DilateOptionsScreen from './DilateOptions';
import DilateOptionsBorderTypePickerScreen from './DilateOptionsBorderTypePicker';
import FlipOptionsScreen from './FlipOptions';
import GuassianBlurOptionsScreen from './GaussianBlurOptions';
import GaussianBlurOptionsBorderTypePickerScreen from './GaussianBlurOptionsBorderTypePicker';
import MainScreen from './Main';
import MedianBlurOptionsScreen from './MedianBlurOptions';

const ManageEffectsScreen: React.FC = () => {
  const { t } = useTranslation();
  const { t: et } = useTranslation('effects');
  const tw = useTailwind();
  const effects = usePhotoEffects();
  const transparency = useModalTransparencyConfig();
  const headerTransparency = useModalHeaderTransparencyConfig();

  return (
    <Stack.Navigator
      screenOptions={({ route }) => ({
        animation: 'slide_from_right',
        contentStyle: tw`flex-1 dark:bg-black bg-white bg-opacity-${String(100 - transparency)}`,
        headerBackTitleVisible: false,
        headerStyle: tw`dark:bg-black bg-white bg-opacity-${String(100 - headerTransparency)}`,
        title: t('EffectOptions', {
          name: (route.params?.index !== undefined && et(effects[route.params.index].name)) || '',
        }),
      })}
    >
      <Stack.Screen
        name="Main"
        component={MainScreen}
        options={({ navigation }) => ({
          headerLeft: ({ tintColor }) =>
            Platform.OS === 'ios' && (
              <Button
                onPress={() => navigation.goBack()}
                title={t('Done')}
                titleStyle={{ color: color(tintColor) }}
                type="clear"
              />
            ),
          headerRight: ({ tintColor }) =>
            Platform.OS === 'android' && (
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
      <Stack.Screen name="BilateralFilterOptions" component={BilateralFilterOptionsScreen} />
      <Stack.Screen
        name="BilateralFilterOptionsBorderTypePicker"
        component={BilateralFilterOptionsBorderTypePickerScreen}
        options={{ title: t('BorderType') }}
      />
      <Stack.Screen name="BlurOptions" component={BlurOptionsScreen} />
      <Stack.Screen
        name="BlurOptionsBorderTypePicker"
        component={BlurOptionsBorderTypePickerScreen}
        options={{ title: t('BorderType') }}
      />
      <Stack.Screen name="BoxFilterOptions" component={BoxFilterOptionsScreen} />
      <Stack.Screen
        name="BoxFilterOptionsBorderTypePicker"
        component={BoxFilterOptionsBorderTypePickerScreen}
        options={{ title: t('BorderType') }}
      />
      <Stack.Screen name="DilateOptions" component={DilateOptionsScreen} />
      <Stack.Screen
        name="DilateOptionsBorderTypePicker"
        component={DilateOptionsBorderTypePickerScreen}
        options={{ title: t('BorderType') }}
      />
      <Stack.Screen name="FlipOptions" component={FlipOptionsScreen} />
      <Stack.Screen name="GaussianBlurOptions" component={GuassianBlurOptionsScreen} />
      <Stack.Screen
        name="GaussianBlurOptionsBorderTypePicker"
        component={GaussianBlurOptionsBorderTypePickerScreen}
        options={{ title: t('BorderType') }}
      />
      <Stack.Screen name="MedianBlurOptions" component={MedianBlurOptionsScreen} />
    </Stack.Navigator>
  );
};

export default React.memo(ManageEffectsScreen);

const Stack = createNativeStackNavigator<ManageEffectsRoutes>();

function color(tintColor?: string) {
  return tintColor?.replace(/\s/g, '');
}
