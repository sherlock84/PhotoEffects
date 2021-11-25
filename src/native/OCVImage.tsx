import React from 'react';
import { ImageProps, NativeModules, requireNativeComponent } from 'react-native';

export type OCVImageViewManagerType = {
  BorderTypes: {
    BORDER_CONSTANT: number;
    BORDER_DEFAULT: number;
    BORDER_ISOLATED: number;
    BORDER_REFLECT: number;
    BORDER_REFLECT101: number;
    BORDER_REFLECT_101: number;
    BORDER_REPLICATE: number;
    BORDER_WRAP: number;
    BORDER_TRANSPARENT: number;
  };
};

const { OCVImageViewManager } = NativeModules as { OCVImageViewManager: OCVImageViewManagerType };

export const { BorderTypes } = OCVImageViewManager;

export const BorderTypeNames: Record<number, keyof typeof BorderTypes> = {
  0: 'BORDER_CONSTANT',
  1: 'BORDER_REPLICATE',
  2: 'BORDER_REFLECT',
  3: 'BORDER_WRAP',
  4: 'BORDER_DEFAULT',
  5: 'BORDER_TRANSPARENT',
  16: 'BORDER_ISOLATED',
};

export type OCVIntrisicImageEffects = {
  bilateralFilter: BilateralFilterOptions;
  blur: BlurOptions;
  boxFilter: BoxFilterOptions;
  flip: FlipOptions;
  grayscale: undefined;
  GaussianBlur: GuassianBlurOptions;
  medianBlur: MedianBlurOptions;
};

export type OCVImageEffect = {
  [K in keyof OCVIntrisicImageEffects]: { name: K; options?: OCVIntrisicImageEffects[K] };
}[keyof OCVIntrisicImageEffects];

export interface OCVImageProps extends ImageProps {
  effects?: Array<OCVImageEffect>;
  onPostProcessEnd?: () => void;
  onPostProcessStart?: () => void;
  showOriginalImage?: boolean;
}

const OCVImageView = requireNativeComponent<OCVImageProps>('OCVImageView');

const OCVImage: React.FC<OCVImageProps> = ({ effects = [], source, ...props }) => {
  const sourceAsArray = React.useMemo(
    () => (typeof source === 'number' ? source : !Array.isArray(source) ? [source] : source),
    [source],
  );

  return <OCVImageView effects={effects} source={sourceAsArray} {...props} />;
};

export default React.memo(OCVImage);

export type BorderType = {
  [K in keyof typeof BorderTypes]: typeof BorderTypes[K];
}[keyof typeof BorderTypes];

export interface BilateralFilterOptions {
  d?: number;
  sigmaColor?: number;
  sigmaSpace?: number;
  borderType?: BorderType;
  iterations?: number;
}

export interface BlurOptions {
  anchorPointX?: number;
  anchorPointY?: number;
  borderType?: BorderType;
  ksizeHeight?: number;
  ksizeWidth?: number;
  iterations?: number;
}

export interface BoxFilterOptions {
  ddepth?: number;
  ksizeWidth?: number;
  ksizeHeight?: number;
  anchorPointX?: number;
  anchorPointY?: number;
  normalize?: boolean;
  borderType?: BorderType;
  iterations?: number;
}

export interface FlipOptions {
  flipCode?: number;
}

export interface GuassianBlurOptions {
  ksizeWidth?: number;
  ksizeHeight?: number;
  sigmaX?: number;
  sigmaY?: number;
  borderType?: BorderType;
  iterations?: number;
}

export interface MedianBlurOptions {
  ksize?: number;
  iterations?: number;
}
