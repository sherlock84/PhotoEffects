import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { CompositeNavigationProp, NavigatorScreenParams, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

declare global {
  type AppRoutes = {
    Home: NavigatorScreenParams<HomeRoutes>;
    Settings: undefined;
  };

  type HomeRoutes = {
    PhotoList: undefined;
    EditPhotoFromCamera: undefined;
    EditPhotoFromLibrary: undefined;
    EditPhotoFromList: { photo: Photo };
    ManageEffects: undefined;
  };

  type HomeNavigations = CompositeNavigationProp<
    BottomTabNavigationProp<AppRoutes, 'Home'>,
    NativeStackNavigationProp<HomeRoutes>
  >;

  type ManageEffectsRoutes = {
    Main: undefined;
    BilateralFilterOptions: { index: number };
    BilateralFilterOptionsBorderTypePicker: { index: number };
    BlurOptions: { index: number };
    BlurOptionsBorderTypePicker: { index: number };
    BoxFilterOptions: { index: number };
    BoxFilterOptionsBorderTypePicker: { index: number };
    DilateOptions: { index: number };
    DilateOptionsBorderTypePicker: { index: number };
    FlipOptions: { index: number };
    GaussianBlurOptions: { index: number };
    GaussianBlurOptionsBorderTypePicker: { index: number };
    MedianBlurOptions: { index: number };
  };

  type ManageEffectsNavigations = NativeStackNavigationProp<ManageEffectsRoutes>;

  type HomeRouteProp<RouteName extends keyof HomeRoutes> = RouteProp<HomeRoutes, RouteName>;

  namespace ReactNavigation {
    interface RootParamList extends AppRoutes {}
  }
}

export {};
