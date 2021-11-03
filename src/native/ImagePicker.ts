import {
  Asset,
  Callback,
  CameraOptions,
  ImageLibraryOptions,
  launchCamera as launchCameraNative,
  launchImageLibrary as launchImageLibraryNative,
} from 'react-native-image-picker';

export function launchCamera(options: CameraOptions) {
  return new Promise<Asset[] | undefined>(function (resolve, reject) {
    launchCameraNative(options, promiseCallback(resolve, reject));
  });
}

export function launchImageLibrary(options: ImageLibraryOptions) {
  return new Promise<Asset[] | undefined>(function (resolve, reject) {
    launchImageLibraryNative(options, promiseCallback(resolve, reject));
  });
}

function promiseCallback(
  resolve: (value: Asset[] | undefined | PromiseLike<Asset[] | undefined>) => void,
  reject: (reason?: any) => void,
): Callback {
  return function (response) {
    if (response.errorCode) {
      reject({ errorCode: response.errorCode, errorMessage: response.errorMessage });
      return;
    }

    if (response.didCancel) {
      resolve(undefined);
      return;
    }

    resolve(response.assets);
  };
}
