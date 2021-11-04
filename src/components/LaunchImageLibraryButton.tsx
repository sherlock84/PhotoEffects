import React from 'react';
import { Button, ButtonProps } from 'react-native-elements';
import { catchError, EMPTY, from, map, switchMap, tap } from 'rxjs';
import tw from 'twrnc';
import { getLogger, useEventObservable, useSubscriber } from '../hooks';
import { launchImageLibrary } from '../native/ImagePicker';

export interface LaunchImageLibraryButtonProps extends ButtonProps {
  onPhotoSelected?: (photo: Photo | null) => any;
  tintColor?: string;
}

const logger = getLogger('LaunchImageLibraryButton');

const LaunchImageLibraryButton: React.FC<LaunchImageLibraryButtonProps> = ({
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
        from(launchImageLibrary({ includeBase64: false, mediaType: 'photo', selectionLimit: 1, quality: 1 })).pipe(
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
      icon={icon || { color, name: 'images-outline', size: 24, type: 'ionicon' }}
      onPress={emitPress}
      titleStyle={[tw.style({ [`text-[${color}]`]: !!color }), titleStyle]}
    />
  );
};

export default React.memo(LaunchImageLibraryButton);
