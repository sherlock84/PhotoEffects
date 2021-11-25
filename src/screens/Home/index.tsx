import { useBottomTabBarHeight } from '@react-navigation/bottom-tabs';
import { useNavigation } from '@react-navigation/core';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Animated } from 'react-native';
import ManageEffectsScreen from './screens/ManageEffects';
import {
  PhotoEditorFromCameraScreen,
  PhotoEditorFromLibraryScreen,
  PhotoEditorFromListScreen,
} from './screens/PhotoEditors';
import PhotoList from './screens/PhotoList';

const Stack = createNativeStackNavigator<HomeRoutes>();

const HomeNavigator: React.FC = () => {
  const { t } = useTranslation();
  const tabBarHeight = useBottomTabBarHeight();
  const animatedTabBarHeight = React.useRef(new Animated.Value(tabBarHeight));
  const navigation = React.useRef(useNavigation<HomeNavigations>());
  React.useEffect(() => {
    animatedTabBarHeight.current.setValue(tabBarHeight);
    navigation.current.setOptions({
      tabBarStyle: {
        position: 'absolute',
        transform: [{ translateY: Animated.subtract(tabBarHeight, animatedTabBarHeight.current) }],
      },
    });
  }, [tabBarHeight]);

  return (
    <Stack.Navigator
      screenListeners={({ route }) => ({
        focus: () => {
          if (route.name === 'ManageEffects') {
            setTimeout(
              () =>
                Animated.timing(animatedTabBarHeight.current, {
                  toValue: 0,
                  duration: 300,
                  useNativeDriver: true,
                }).start(),
              0,
            );
          } else {
            setTimeout(
              () =>
                Animated.timing(animatedTabBarHeight.current, {
                  toValue: tabBarHeight,
                  duration: 300,
                  useNativeDriver: true,
                }).start(),
              0,
            );
          }
        },
      })}
    >
      <Stack.Screen name="PhotoList" component={PhotoList} options={{ headerShown: true, title: t('PhotoList') }} />
      <Stack.Screen
        name="EditPhotoFromCamera"
        component={PhotoEditorFromCameraScreen}
        options={{ title: t('TakePhoto') }}
      />
      <Stack.Screen
        name="EditPhotoFromLibrary"
        component={PhotoEditorFromLibraryScreen}
        options={{ title: t('SelectPhoto') }}
      />
      <Stack.Screen
        name="EditPhotoFromList"
        component={PhotoEditorFromListScreen}
        options={({ route }) => ({ title: t('EditPhoto', { fileName: route.params.photo.fileName }) })}
      />
      <Stack.Screen
        name="ManageEffects"
        component={ManageEffectsScreen}
        options={{
          animation: 'slide_from_bottom',
          headerShown: false,
          presentation: 'transparentModal',
          title: t('ManageEffects'),
        }}
      />
    </Stack.Navigator>
  );
};

export default React.memo(HomeNavigator);
