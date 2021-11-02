import { NativeModules } from 'react-native';

export interface RNTOpenCV {
  grayscale(reactTag: number): Promise<void>;
}

const { RNTOpenCV: OpenCV } = NativeModules as { RNTOpenCV: RNTOpenCV };

export default OpenCV;
