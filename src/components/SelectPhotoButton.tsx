import React from 'react';
import { Button, ButtonProps } from 'react-native-elements';
import { catchError, from, switchMap } from 'rxjs';
import tw from 'twrnc';
import { getLogger, useEventObservable } from '../hooks';
import { launchImageLibrary } from '../native/ImagePicker';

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
  const [onPress$, handlePress] = useEventObservable<Required<ButtonProps>['onPress']>(onPress);

  React.useEffect(() => {
    const subscription = onPress$
      .pipe(
        switchMap(() =>
          from(launchImageLibrary({ includeBase64: false, mediaType: 'photo', selectionLimit: 1, quality: 1 })).pipe(
            catchError((error, caught) => {
              logger.error(
                'Cannot select a photo due to error.',
                `Error code: ${error.errorCode}`,
                `Error message: ${error.errorMessage}`,
              );
              return caught;
            }),
          ),
        ),
      )
      .subscribe(photo => {
        logger.debug('The selected image from image library is', photo);
        typeof onPhotoSelected === 'function' && onPhotoSelected(photo);
      });

    return function () {
      subscription.unsubscribe();
    };
  }, [onPhotoSelected, onPress$]);

  return (
    <Button
      {...props}
      icon={icon || { color, name: 'images-outline', size: 24, type: 'ionicon' }}
      onPress={handlePress}
      titleStyle={[tw.style({ [`text-[${color}]`]: !!color }), titleStyle]}
    />
  );
};

export default React.memo(SelectPhotoButton);
