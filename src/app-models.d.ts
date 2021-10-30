import type { Asset } from 'react-native-image-picker';

declare global {
  /**
   * Represents a photo or an image stored on the device.
   */
  interface Photo extends Asset {}
}

export {};
