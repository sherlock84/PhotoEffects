import { BottomTabNavigationOptions, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeNavigator from './Home';
import SettingsScreen from './Settings';

const Tab = createBottomTabNavigator<AppRoutes>();

const AppNavigator: React.FC = () => {
  const { t } = useTranslation();
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Home" component={HomeNavigator} options={{ tabBarIcon: HomeIcon }} />
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{ headerShown: true, tabBarIcon: SettingsIcon, title: t('Settings') }}
      />
    </Tab.Navigator>
  );
};

export default React.memo(AppNavigator);

const HomeIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ color, focused, size }) => (
  <Icon color={color} name={focused ? 'home' : 'home-outline'} size={size} />
);

const SettingsIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ color, focused, size }) => (
  <Icon color={color} name={focused ? 'settings' : 'settings-outline'} size={size} />
);
