import type { Asset } from 'react-native-image-picker';
import type { OCVIntrisicImageEffects } from './native/OCVImage';

declare global {
  /**
   * Represents a photo or an image stored on the device or
   * a photo taken from the device camera.
   */
  interface Photo extends Asset {}

  interface PhotoEffectSpec<Name extends keyof OCVIntrisicImageEffects = keyof OCVIntrisicImageEffects> {
    defaultOptions?: OCVIntrisicImageEffects[Name];
    name: Name;
    optionsScreenRoute?: Exclude<keyof ManageEffectsRoutes, 'Main'>;
  }

  interface PhotoEffect<Name extends keyof OCVIntrisicImageEffects = keyof OCVIntrisicImageEffects>
    extends PhotoEffectSpec<Name> {
    id: string;
    enabled?: boolean;
    options?: OCVIntrisicImageEffects[Name] & { valuePreviewAsText?: string };
  }

  interface PhotoEffectSection {
    headerKey: 'Available' | 'InUse';
  }

  type PhotoEffectOptionSpecs<Options> = Options extends never ? never : Record<keyof Options, string>;

  interface PhotoEditorState {
    effects: PhotoEffect[];
  }

  interface PersistentConfigurationState {
    modalTransparency?: string | null;
    modalHeaderTransparency?: string | null;
  }

  interface ConfigurationState {
    error?: any;
    isPending: boolean;
    modalHeaderTransparency: number;
    modalTransparency: number;
  }

  interface DefaultRootState {
    configurations: ConfigurationState;
    photoEditor: PhotoEditorState;
  }
}

export {};
