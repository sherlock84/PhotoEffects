import React from 'react';
import { findNodeHandle, Image, ImageProps } from 'react-native';
import { getLogger } from '../hooks';
import OpenCV from '../native/OpenCV';

export interface OCVImageProps extends ImageProps {}

const logger = getLogger('OCVImage');

const OCVImage: React.FC<OCVImageProps> = ({ onLoadEnd, ...props }) => {
  const imageRef = React.useRef<Image>(null);
  const reactTagRef = React.useRef<number>();
  const handleLoadEnd = React.useCallback<Required<ImageProps>['onLoadEnd']>(async () => {
    if (reactTagRef.current) {
      await OpenCV.grayscale(reactTagRef.current);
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

  return <Image onLoadEnd={handleLoadEnd} ref={imageRef} {...props} />;
};

export default OCVImage;
