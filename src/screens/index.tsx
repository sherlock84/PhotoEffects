import { BottomTabNavigationOptions, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import NotImplemented from '../components/NotImplemented';
import HomeNavigator from './Home';

const Tab = createBottomTabNavigator<AppRoutes>();

const AppNavigator: React.FC = () => (
  <Tab.Navigator screenOptions={{ headerShown: false, unmountOnBlur: true }}>
    <Tab.Screen name="Home" component={HomeNavigator} options={{ tabBarIcon: HomeIcon }} />
    <Tab.Screen name="Settings" component={NotImplemented} options={{ tabBarIcon: SettingsIcon }} />
  </Tab.Navigator>
);

export default React.memo(AppNavigator);

const HomeIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ color, focused, size }) => (
  <Icon color={color} name={focused ? 'home' : 'home-outline'} size={size} />
);

const SettingsIcon: BottomTabNavigationOptions['tabBarIcon'] = ({ color, focused, size }) => (
  <Icon color={color} name={focused ? 'settings' : 'settings-outline'} size={size} />
);
