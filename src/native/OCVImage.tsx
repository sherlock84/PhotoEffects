import React from 'react';
import { ImageProps, requireNativeComponent } from 'react-native';

export interface OCVImageEffect {}

export interface OCVImageProps extends ImageProps {
  effects?: Array<OCVImageEffect>;
  onPostProcessEnd?: () => void;
  onPostProcessStart?: () => void;
  showOriginalImage?: boolean;
}

const OCVImageView = requireNativeComponent<OCVImageProps>('OCVImageView');

const OCVImage: React.FC<OCVImageProps> = ({ source, ...props }) => {
  const sourceAsArray = React.useMemo(
    () => (typeof source === 'number' ? source : !Array.isArray(source) ? [source] : source),
    [source],
  );

  return <OCVImageView source={sourceAsArray} {...props} />;
};

export default React.memo(OCVImage);
