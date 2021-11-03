import { useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import tw from 'twrnc';
import LaunchCameraButton from '../../../components/LaunchCameraButton';
import LaunchImageLibraryButton from '../../../components/LaunchImageLibraryButton';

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
  const navigation = useNavigation<HomeNavigations>();
  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: ({ tintColor }) => (
        <>
          <LaunchCameraButton
            onPhotoSelected={handlePhotoSelected}
            tintColor={tintColor}
            title={t('TakePhoto')}
            titleStyle={tw`portrait:hidden landscape:flex`}
            type="clear"
          />
          <LaunchImageLibraryButton
            onPhotoSelected={handlePhotoSelected}
            tintColor={tintColor}
            title={t('SelectPhoto')}
            titleStyle={tw`portrait:hidden landscape:flex`}
            type="clear"
          />
        </>
      ),
    });

    function handlePhotoSelected(photo: Photo | null) {
      if (photo) {
        navigation.navigate('EditPhoto', { photo });
      }
    }
  }, [navigation, t]);
}
