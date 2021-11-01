import { NativeModules } from 'react-native';

export interface RNTOpenCV {
  cleanUp(reactTag: number): void;
  grayscale(reactTag: number): void;
}

const { RNTOpenCV: OpenCV } = NativeModules as { RNTOpenCV: RNTOpenCV };

export default OpenCV;
