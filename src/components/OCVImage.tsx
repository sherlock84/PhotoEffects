import React from 'react';
import { ActivityIndicator, ActivityIndicatorProps, findNodeHandle, Image, ImageProps, View } from 'react-native';
import tw from 'twrnc';
import { getLogger } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {
  activityIndicatorSize?: ActivityIndicatorProps['size'];
  showLoadActivityIndicator?: boolean;
  showPostProcessAcitivtyIndicator?: boolean;
}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({
  activityIndicatorSize = 'large',
  onLoadEnd,
  onLoadStart,
  showLoadActivityIndicator = false,
  showPostProcessAcitivtyIndicator = false,
  ...props
}) => {
  const [pendingLoad, setPendingLoad] = React.useState(false);
  const [pendingPostProcess, setPendingProcess] = React.useState(false);
  const imageRef = React.useRef<Image>(null);
  const reactTagRef = React.useRef<number>();

  const handleLoadStart = React.useCallback<Required<ImageProps>['onLoadStart']>(() => {
    setPendingLoad(true);
    typeof onLoadStart === 'function' && onLoadStart();
  }, [onLoadStart]);

  const handleLoadEnd = React.useCallback<Required<ImageProps>['onLoadEnd']>(async () => {
    setPendingLoad(false);
    if (reactTagRef.current) {
      setPendingProcess(true);
      try {
        await OpenCV.grayscale(reactTagRef.current);
      } catch (error) {
        logger.error('An error occurred while post-processing image', error);
      } finally {
        setPendingProcess(false);
      }
    }
    typeof onLoadEnd === 'function' && onLoadEnd();
  }, [onLoadEnd]);

  React.useEffect(() => {
    const reactTag = findNodeHandle(imageRef.current);
    if (reactTag) {
      logger.debug('Found reactTag of the Image component', reactTag);
      reactTagRef.current = reactTag;
    }
  }, []);

  return (
    <>
      <Image onLoadEnd={handleLoadEnd} onLoadStart={handleLoadStart} ref={imageRef} {...props} />
      {((showLoadActivityIndicator && pendingLoad) || (showPostProcessAcitivtyIndicator && pendingPostProcess)) && (
        <View
          style={tw.style(
            'absolute inset-0 items-center justify-center bg-opacity-80',
            tw.prefixMatch('dark') ? 'bg-black' : 'bg-white',
          )}
        >
          <ActivityIndicator size={activityIndicatorSize} />
        </View>
      )}
    </>
  );
};

export default React.memo(OCVImage);
