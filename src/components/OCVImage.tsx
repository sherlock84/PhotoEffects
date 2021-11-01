import React from 'react';
import { findNodeHandle, Image, ImageProps } from 'react-native';
import { getLogger } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = props => {
  const imageRef = React.useRef<Image>(null);
  React.useEffect(() => {
    const reactTag = findNodeHandle(imageRef.current);
    if (reactTag) {
      logger.debug('Found Image component with reactTag ', reactTag);
      OpenCV.grayscale(reactTag);
    } else {
      logger.error('Cannot retrieve reactTag for Image component.');
    }

    return () => {
      if (reactTag) {
        logger.debug(`Image component with reactTag ${reactTag} was unmounted. Cleaning up...`);
        OpenCV.cleanUp(reactTag);
      }
    };
  }, []);
  return <Image ref={imageRef} {...props} />;
};

export default OCVImage;
