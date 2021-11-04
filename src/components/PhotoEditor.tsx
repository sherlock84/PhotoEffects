import React from 'react';
import { View, ViewProps } from 'react-native';
import OCVImage, { OCVImageProps } from './OCVImage';

export interface PhotoEditorProps extends ViewProps {
  imageProps?: Omit<OCVImageProps, 'source'>;
  photo: Photo;
}

const PhotoEditor = React.forwardRef<View, PhotoEditorProps>(({ imageProps, photo, ...props }, forwardedRef) => (
  <View ref={forwardedRef} {...props}>
    <OCVImage
      resizeMode="cover"
      source={{ uri: photo.uri, height: photo.height, width: photo.width }}
      {...imageProps}
    />
  </View>
));

export default React.memo(PhotoEditor);
