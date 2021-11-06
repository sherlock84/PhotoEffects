import { useNavigation } from '@react-navigation/core';
import { useRoute } from '@react-navigation/native';
import React from 'react';
import { TFunction, useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';
import { catchError, defer, EMPTY, iif, map, mapTo, Observable, of, switchMapTo, tap, withLatestFrom } from 'rxjs';
import PhotoEditor from '../../../components/PhotoEditor';
import {
  getLogger,
  useEventObservable,
  useMountedObservable,
  useObserver,
  useShowAlertErrorCatcher,
  useStateBehavior,
  useSubscriber,
  useTailwind,
  useValueObservable,
} from '../../../hooks';
import { launchCamera, launchImageLibrary } from '../../../native/ImagePicker';

const logger = getLogger('EditPhotoFromLibraryScreen');

function PhotoEditorScreenBy(photoPromiseFactory: () => Promise<Photo[] | undefined>): React.FC {
  return function PhotoEditorScreen() {
    const tw = useTailwind();
    const { t } = useTranslation();
    const navigation$ = useValueObservable(useNavigation<HomeNavigations>());
    const mounted$ = useMountedObservable();
    const photo$ = useStateBehavior<Photo | null>();
    const showActivityIndicator$ = useStateBehavior(true);
    const [onPostProcessEnd$, onPostProcessEnd] = useEventObservable<void>();
    const showAlert = useShowAlertErrorCatcher(
      useBackToPhotoListIfNoPhotoSelectedFeedbackHandler(navigation$),
      useErrorCodeWithTranslation(t),
      useErrorMessageWithTranslation(t),
    );
    useObserver(onPostProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);
    useObserver(
      mounted$.pipe(
        switchMapTo(defer(photoPromiseFactory).pipe(catchError(showAlert))),
        tap(debugSelectedPhotos),
        map(assets => (assets && assets[0]) || null),
      ),
      photo$,
    );
    useSubscriber(
      photo$.pipe(withLatestFrom(navigation$)),
      React.useCallback(
        ([photo, navigation]) => {
          if (!photo) {
            navigation.navigate('PhotoList');
          } else {
            navigation.setOptions({ title: t('EditPhoto') });
          }
        },
        [t],
      ),
    );

    return (
      <>
        {photo$.value && <PhotoEditor imageProps={{ onPostProcessEnd }} photo={photo$.value} style={tw`flex-1`} />}
        {showActivityIndicator$.value && (
          <View style={tw`absolute inset-0 items-center justify-center`}>
            <ActivityIndicator
              color={tw.prefixMatch('dark') ? 'black' : 'white'}
              size="large"
              style={tw`rounded-lg p-2 dark:bg-white/25 bg-black/25`}
            />
          </View>
        )}
      </>
    );
  };
}

export const PhotoEditorFromCameraScreen = React.memo(
  PhotoEditorScreenBy(() =>
    launchCamera({ includeBase64: false, mediaType: 'photo', cameraType: 'front', quality: 1 }),
  ),
);

export const PhotoEditorFromLibraryScreen = React.memo(
  PhotoEditorScreenBy(() =>
    launchImageLibrary({ includeBase64: false, mediaType: 'photo', selectionLimit: 1, quality: 1 }),
  ),
);

export const PhotoEditorFromListScreen = React.memo(() => {
  const tw = useTailwind();
  const photo = useSelectedPhoto();
  return <PhotoEditor photo={photo} style={tw`flex-1`} />;
});

function useSelectedPhoto() {
  const route = useRoute<HomeRouteProp<'EditPhotoFromList'>>();
  return route.params.photo;
}

function debugSelectedPhotos(photos: Photo[] | undefined) {
  if (photos && photos.length > 0) {
    logger.debug('Selected photos', photos);
  } else {
    logger.debug('No photos have been selected.');
  }
}

function useBackToPhotoListIfNoPhotoSelectedFeedbackHandler(navigation$: Observable<HomeNavigations>) {
  return React.useCallback(
    (feedback$: Observable<string | undefined>) =>
      feedback$.pipe(
        withLatestFrom(navigation$),
        tap(([, navigation]) => navigation.navigate('PhotoList')),
      ),
    [navigation$],
  );
}

function useErrorCodeWithTranslation(t: TFunction<'translation'>) {
  return React.useCallback(
    (error: any) => iif(() => error.errorCode === 'camera_unavailable', of(t('CameraUnavailable')), EMPTY),
    [t],
  );
}

function useErrorMessageWithTranslation(t: TFunction<'translation'>) {
  return React.useCallback(
    (error: any) => iif(() => !!error.errorMessage, of(error.errorMessage), of(t('CameraUnavailableErrorMessage'))),
    [t],
  );
}
