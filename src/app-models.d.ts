import type { Asset } from 'react-native-image-picker';
import type { OCVIntrisicImageEffects } from './native/OCVImage';

declare global {
  /**
   * Represents a photo or an image stored on the device or
   * a photo taken from the device camera.
   */
  interface Photo extends Asset {}

  interface PhotoEffect {
    id: string;
    configurable?: boolean;
    descriptionKey?: string;
    enabled?: boolean;
    name: keyof OCVIntrisicImageEffects;
    options?: PhotoEffectOptions<OCVIntrisicImageEffects[this['name']]>;
  }

  interface PhotoEffectSection {
    headerKey: 'Available' | 'InUse';
  }

  type PhotoEffectOptions<Options> = Options extends never
    ? never
    : { [Option in keyof Options]?: PhotoEffectOption<Option> } & { valuePreviewAsText?: string };

  interface PhotoEffectOption<Option> {
    descriptionKey?: string;
    name: Option;
    valueAsString?: string;
  }

  interface PhotoEditorState {
    effects: PhotoEffect[];
  }

  interface RootState {
    photoEditor: PhotoEditorState;
  }
}

export {};
