import { useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import tw from 'twrnc';
import SelectPhotoButton from '../../../components/SelectPhotoButton';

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
        <SelectPhotoButton
          onPhotoSelected={handlePhotoSelected}
          tintColor={tintColor}
          title={t('SelectPhoto')}
          titleStyle={tw`portrait:hidden landscape:flex`}
          type="clear"
        />
      ),
    });

    function handlePhotoSelected(photo: Photo | null) {
      if (photo) {
        navigation.navigate('EditPhoto', { photo });
      }
    }
  }, [navigation, t]);
}
