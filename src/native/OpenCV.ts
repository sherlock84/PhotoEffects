import { NativeModules, NodeHandle } from 'react-native';

export interface OpenCVEffect {}

export interface RNTOpenCV {
  applyEffects(effects: Array<OpenCVEffect>, reactTag: NodeHandle): Promise<void>;
  cleanUp(reactTag: NodeHandle): void;
}

const { RNTOpenCV: OpenCV } = NativeModules as { RNTOpenCV: RNTOpenCV };

export default OpenCV;
