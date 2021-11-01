import { useRoute } from '@react-navigation/core';
import React from 'react';
import { ImageProps, View } from 'react-native';
import tw from 'twrnc';
import OCVImage from '../../../components/OCVImage';
import { getLogger } from '../../../hooks';

const logger = getLogger('PhotoEditorScreen');

const PhotoEditorScreen: React.FC = () => {
  const photo = useSelectedPhoto();
  const handleError = React.useCallback<Required<ImageProps>['onError']>(error => {
    logger.error('Error when loading photo.', error);
  }, []);
  const handleLoadStart = React.useCallback(() => {
    logger.debug('Loading photo...');
  }, []);
  const handleLoad = React.useCallback(() => {
    logger.debug('Photo loaded successfully.');
  }, []);
  const handleLoadEnd = React.useCallback(() => {
    logger.debug('Done loading photo.');
  }, []);

  return (
    <View style={tw`flex-1`}>
      <OCVImage
        onError={handleError}
        onLoad={handleLoad}
        onLoadEnd={handleLoadEnd}
        onLoadStart={handleLoadStart}
        resizeMode="cover"
        source={{ uri: photo.uri, height: photo.height, width: photo.width }}
      />
    </View>
  );
};

export default React.memo(PhotoEditorScreen);

function useSelectedPhoto() {
  const route = useRoute<HomeRouteProp<'EditPhoto'>>();
  return route.params.photo;
}
