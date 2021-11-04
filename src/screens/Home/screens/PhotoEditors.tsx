import { useNavigation } from '@react-navigation/core';
import { useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';
import { catchError, defer, map, mapTo, of, switchMapTo, tap, withLatestFrom } from 'rxjs';
import PhotoEditor from '../../../components/PhotoEditor';
import {
  getLogger,
  useEventObservable,
  useMountedObservable,
  useObserver,
  useStateBehavior,
  useStateObservable,
  useSubscriber,
  useTailwind,
} from '../../../hooks';
import { launchCamera, launchImageLibrary } from '../../../native/ImagePicker';

const logger = getLogger('EditPhotoFromLibraryScreen');

function PhotoEditorScreenBy(photoPromiseFactory: () => Promise<Photo[] | undefined>): React.FC {
  return function PhotoEditorScreen() {
    const tw = useTailwind();
    const { t } = useTranslation();
    const navigation$ = useStateObservable(useNavigation<HomeNavigations>());
    const mounted$ = useMountedObservable();
    const photo$ = useStateBehavior<Photo | null>();
    const showActivityIndicator$ = useStateBehavior(true);
    const [onPostProcessEnd$, onPostProcessEnd] = useEventObservable<void>();
    useObserver(onPostProcessEnd$.pipe(mapTo(false)), showActivityIndicator$);
    useObserver(
      mounted$.pipe(
        switchMapTo(
          defer(photoPromiseFactory).pipe(
            catchError(error => {
              logger.error('Error while initializing image picker', error);
              return of(undefined);
            }),
          ),
        ),
        tap(photos => {
          if (photos && photos.length > 0) {
            logger.debug('Selected photos', photos);
          } else {
            logger.debug('No photos have been selected.');
          }
        }),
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

export const PhotoEditorFromListScreen: React.FC = () => {
  const tw = useTailwind();
  const photo = useSelectedPhoto();
  return <PhotoEditor photo={photo} style={tw`flex-1`} />;
};

function useSelectedPhoto() {
  const route = useRoute<HomeRouteProp<'EditPhotoFromList'>>();
  return route.params.photo;
}
