import { useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { combineLatestWith } from 'rxjs';
import tw from 'twrnc';
import LaunchCameraButton from '../../../components/LaunchCameraButton';
import LaunchImageLibraryButton from '../../../components/LaunchImageLibraryButton';
import { useEventObservable, useLayoutSubscriber, useStateObservable, useSubscriber } from '../../../hooks';

const PhotoListScreen: React.FC = () => {
  const { t } = useTranslation();
  useHeaderRight();

  return (
    <View style={tw`flex-1`}>
      <Text style={tw`m-auto`}>{t('EmptyList')}</Text>
    </View>
  );
};

export default React.memo(PhotoListScreen);

function useHeaderRight() {
  const { t } = useTranslation();
  const navigation$ = useStateObservable(useNavigation<HomeNavigations>());
  const [photoSelected$, emitPhotoSelected] = useEventObservable<Photo | null>();

  useLayoutSubscriber(
    navigation$,
    React.useCallback(
      navigation =>
        navigation?.setOptions({
          headerRight: ({ tintColor }) => (
            <>
              <LaunchCameraButton
                onPhotoSelected={emitPhotoSelected}
                tintColor={tintColor}
                title={t('TakePhoto')}
                titleStyle={tw`portrait:hidden landscape:flex`}
                type="clear"
              />
              <LaunchImageLibraryButton
                onPhotoSelected={emitPhotoSelected}
                tintColor={tintColor}
                title={t('SelectPhoto')}
                titleStyle={tw`portrait:hidden landscape:flex`}
                type="clear"
              />
            </>
          ),
        }),
      [emitPhotoSelected, t],
    ),
  );

  useSubscriber(
    photoSelected$.pipe(combineLatestWith(navigation$)),
    React.useCallback(([photo, navigation]) => {
      if (photo) {
        navigation?.navigate('EditPhoto', { photo });
      }
    }, []),
  );
}
