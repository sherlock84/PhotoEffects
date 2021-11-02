import React from 'react';
import { findNodeHandle, Image, ImageProps } from 'react-native';
import { getLogger } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({ onLoad, ...props }) => {
  const imageRef = React.useRef<Image>(null);
  const reactTagRef = React.useRef<number>();
  const handleLoad = React.useCallback<Required<ImageProps>['onLoad']>(
    async event => {
      if (reactTagRef.current) {
        await OpenCV.grayscale(reactTagRef.current);
      }
      typeof onLoad === 'function' && onLoad(event);
    },
    [onLoad],
  );
  React.useEffect(() => {
    const reactTag = findNodeHandle(imageRef.current);
    if (reactTag) {
      logger.debug('Found reactTag of the Image component', reactTag);
      reactTagRef.current = reactTag;
    }

    return () => {
      if (reactTag) {
        logger.debug(`Image component with reactTag ${reactTag} unmounted. Cleaning up...`);
        OpenCV.cleanUp(reactTag);
      }
    };
  }, []);

  return <Image onLoad={handleLoad} ref={imageRef} {...props} />;
};

export default OCVImage;
