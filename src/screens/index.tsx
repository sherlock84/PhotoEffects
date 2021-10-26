import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import React from 'react';
import NotImplemented from '../components/NotImplemented';

export type AppRoutes = {
  Home: undefined;
  Settings: undefined;
};

const Tab = createBottomTabNavigator<AppRoutes>();

const AppNavigator: React.FC = () => (
  <Tab.Navigator defaultScreenOptions={{ headerShown: false, unmountOnBlur: true }}>
    <Tab.Screen name="Home" component={NotImplemented} />
    <Tab.Screen name="Settings" component={NotImplemented} />
  </Tab.Navigator>
);

export default React.memo(AppNavigator);
