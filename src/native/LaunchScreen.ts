import { NativeModules } from 'react-native';

export type RNTLaunchScreen = {
  hide(): Promise<void>;
};

const { LaunchScreen } = NativeModules;

export default LaunchScreen as RNTLaunchScreen;
