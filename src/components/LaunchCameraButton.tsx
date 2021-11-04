import React from 'react';
import { Button, ButtonProps } from 'react-native-elements';
import { catchError, EMPTY, from, map, switchMap, tap } from 'rxjs';
import tw from 'twrnc';
import { getLogger, useEventObservable, useSubscriber } from '../hooks';
import { launchCamera } from '../native/ImagePicker';

export interface LaunchCameraButtonProps extends ButtonProps {
  onPhotoSelected?: (photo: Photo | null) => any;
  tintColor?: string;
}

const logger = getLogger('LaunchCameraButton');

const LaunchCameraButton: React.FC<LaunchCameraButtonProps> = ({
  icon,
  onPhotoSelected = () => undefined,
  onPress = () => undefined,
  tintColor,
  titleStyle,
  ...props
}) => {
  const color = React.useMemo(() => tintColor?.replace(/\s/g, ''), [tintColor]);
  const [onPress$, emitPress] = useEventObservable(onPress);
  useSubscriber(
    onPress$.pipe(
      switchMap(() =>
        from(launchCamera({ includeBase64: false, mediaType: 'photo', cameraType: 'front', quality: 1 })).pipe(
          catchError((error, caught) => {
            if (error.errorCode === 'camera_unavailable') {
              logger.info('The device does not have a camera.');
              return EMPTY;
            } else {
              return caught;
            }
          }),
          catchError(error => {
            logger.error(
              'Cannot select a photo due to error.',
              `Error code: ${error.errorCode}`,
              `Error message: ${error.errorMessage}`,
            );
            return EMPTY;
          }),
          tap(photos => photos && logger.debug('Selected photos', photos)),
          map(photos => (photos && photos[0]) || null),
        ),
      ),
    ),
    onPhotoSelected,
  );

  return (
    <Button
      {...props}
      icon={icon || { color, name: 'camera-outline', size: 24, type: 'ionicon' }}
      onPress={emitPress}
      titleStyle={[tw.style({ [`text-[${color}]`]: !!color }), titleStyle]}
    />
  );
};

export default React.memo(LaunchCameraButton);
