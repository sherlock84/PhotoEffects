import type { Asset } from 'react-native-image-picker';
import type { OCVIntrisicImageEffects } from './native/OCVImage';

declare global {
  /**
   * Represents a photo or an image stored on the device or
   * a photo taken from the device camera.
   */
  interface Photo extends Asset {}

  interface PhotoEffectSpec {
    defaultOptions?: OCVIntrisicImageEffects[this['name']];
    descriptionKey?: string;
    name: keyof OCVIntrisicImageEffects;
    optionHelperKeys?: PhotoEffectOptionSpecs<OCVIntrisicImageEffects[this['name']]>;
    optionsScreenRoute?: Exclude<keyof ManageEffectsRoutes, 'Main'>;
  }

  interface PhotoEffect extends PhotoEffectSpec {
    id: string;
    enabled?: boolean;
    options?: OCVIntrisicImageEffects[this['name']];
  }

  interface PhotoEffectSection {
    headerKey: 'Available' | 'InUse';
  }

  type PhotoEffectOptionSpecs<Options> = Options extends never ? never : Record<keyof Options, string>;

  interface PhotoEditorState {
    effects: PhotoEffect[];
  }

  interface RootState {
    photoEditor: PhotoEditorState;
  }
}

export {};
