import {
  Asset,
  ImageLibraryOptions,
  ImagePickerResponse,
  launchImageLibrary as launchImageLibraryNative,
} from 'react-native-image-picker';

export function launchImageLibrary(options: ImageLibraryOptions) {
  return new Promise<Asset | null>(function (resolve, reject) {
    launchImageLibraryNative(options, function (response: ImagePickerResponse) {
      if (response.errorCode) {
        reject({ errorCode: response.errorCode, errorMessage: response.errorMessage });
        return;
      }

      if (response.didCancel) {
        resolve(null);
        return;
      }

      resolve((response.assets && response.assets[0]) || null);
    });
  });
}
