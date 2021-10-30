import React from 'react';
import { GestureResponderEvent, StyleSheet, TextStyle } from 'react-native';
import { Button, ButtonProps } from 'react-native-elements';
import { ImagePickerResponse, launchImageLibrary } from 'react-native-image-picker';
import tw from 'twrnc';
import { getLogger } from '../hooks';

export interface SelectPhotoButtonProps extends ButtonProps {
  onPhotoSelected?: (photo: Photo | null) => any;
  tintColor?: string;
}

const logger = getLogger('SelectPhotoButton');

const SelectPhotoButton: React.FC<SelectPhotoButtonProps> = ({
  icon,
  onPhotoSelected,
  onPress,
  tintColor,
  titleStyle,
  ...props
}) => {
  const color = React.useMemo(() => tintColor?.replace(/\s/g, ''), [tintColor]);
  const callback = React.useCallback(
    (response: ImagePickerResponse) => {
      if (response.errorCode) {
        logger.error(
          'Cannot select a photo due to error.',
          `Error code: ${response.errorCode}`,
          `Error message: ${response.errorMessage}`,
        );
        return;
      }

      if (response.didCancel) {
        logger.debug('Photo selection has been cancelled.');
        return;
      }

      logger.debug('One or more photos have been selected.', response.assets);
      typeof onPhotoSelected === 'function' && onPhotoSelected((response.assets && response.assets[0]) || null);
    },
    [onPhotoSelected],
  );
  const handlePress = React.useCallback(
    (event: GestureResponderEvent) => {
      launchImageLibrary({ includeBase64: false, mediaType: 'photo', selectionLimit: 1, quality: 1 }, callback);
      typeof onPress === 'function' && onPress(event);
    },
    [callback, onPress],
  );

  return (
    <Button
      {...props}
      icon={icon || { color, name: 'images-outline', size: 24, type: 'ionicon' }}
      onPress={handlePress}
      titleStyle={StyleSheet.compose<TextStyle>(tw.style({ [`text-[${color}]`]: !!color }), titleStyle)}
    />
  );
};

export default React.memo(SelectPhotoButton);
