import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React from 'react';
import { useTranslation } from 'react-i18next';
import PhotoEditor from './screens/PhotoEditor';
import PhotoList from './screens/PhotoList';

const Stack = createNativeStackNavigator<HomeRoutes>();

const HomeNavigator: React.FC = () => {
  const { t } = useTranslation();

  return (
    <Stack.Navigator>
      <Stack.Screen name="PhotoList" component={PhotoList} options={{ title: t('PhotoList') }} />
      <Stack.Screen
        name="EditPhoto"
        component={PhotoEditor}
        options={({ route }) => ({ title: t('EditPhoto', { fileName: route.params.photo.fileName }) })}
      />
    </Stack.Navigator>
  );
};

export default HomeNavigator;
