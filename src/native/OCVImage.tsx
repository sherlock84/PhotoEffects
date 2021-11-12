import React from 'react';
import { ImageProps, requireNativeComponent } from 'react-native';

export type OCVIntrisicImageEffects = {
  grayscale: never;
};

export type OCVImageEffect = {
  [K in keyof OCVIntrisicImageEffects]: OCVIntrisicImageEffects[K] extends never
    ? K
    : { name: K; options?: OCVIntrisicImageEffects[K] };
}[keyof OCVIntrisicImageEffects];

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
