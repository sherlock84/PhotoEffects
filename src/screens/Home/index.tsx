import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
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

  return (
    <Stack.Navigator>
      <Stack.Screen name="PhotoList" component={PhotoList} options={{ title: t('PhotoList') }} />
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
