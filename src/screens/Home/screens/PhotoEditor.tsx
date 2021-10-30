import { useRoute } from '@react-navigation/core';
import React from 'react';
import { Image, ScrollView } from 'react-native';
import tw from 'twrnc';

const PhotoEditor: React.FC = () => {
  const {
    params: { photo },
  } = useRoute<HomeRouteProp<'EditPhoto'>>();
  return (
    <ScrollView style={tw`flex-1`}>
      <ScrollView horizontal style={tw`w-full`}>
        <Image resizeMode="contain" source={{ uri: photo.uri, height: photo.height, width: photo.width }} />
      </ScrollView>
    </ScrollView>
  );
};

export default React.memo(PhotoEditor);
