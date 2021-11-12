import type { Asset } from 'react-native-image-picker';
import type { OCVIntrisicImageEffects } from './native/OCVImage';

declare global {
  /**
   * Represents a photo or an image stored on the device or
   * a photo taken from the device camera.
   */
  interface Photo extends Asset {}

  interface PhotoEffect {
    configurable?: boolean;
    descriptionKey?: string;
    enabled?: boolean;
    name: keyof OCVIntrisicImageEffects;
    options?: OCVIntrisicImageEffects[this['name']] extends never
      ? { valueAsString: undefined }
      : PhotoEffectOptions<OCVIntrisicImageEffects[this['name']]>;
  }

  interface PhotoEffectSection {
    headerKey: 'Available' | 'InUse';
  }

  type PhotoEffectOptions<Options> = {
    [Option in keyof Options]?: PhotoEffectOption<Option>;
  };

  interface PhotoEffectOption<Option> {
    descriptionKey?: string;
    name: Option;
    valueAsString?: string;
  }
}

export {};
