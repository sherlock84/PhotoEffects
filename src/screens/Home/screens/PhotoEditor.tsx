import { useRoute } from '@react-navigation/core';
import React from 'react';
import { View } from 'react-native';
import tw from 'twrnc';
import OCVImage from '../../../components/OCVImage';

const PhotoEditorScreen: React.FC = () => {
  const photo = useSelectedPhoto();

  return (
    <View style={tw`flex-1`}>
      <OCVImage resizeMode="cover" source={{ uri: photo.uri, height: photo.height, width: photo.width }} />
    </View>
  );
};

export default React.memo(PhotoEditorScreen);

function useSelectedPhoto() {
  const route = useRoute<HomeRouteProp<'EditPhoto'>>();
  return route.params.photo;
}
