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
  MorphShapes: {
    MORPH_RECT: number;
    MORPH_CROSS: number;
    MORPH_ELLIPSE: number;
  };
};

const { OCVImageViewManager } = NativeModules as { OCVImageViewManager: OCVImageViewManagerType };

export const { BorderTypes, MorphShapes } = OCVImageViewManager;

export const BorderTypeNames: Record<number, keyof typeof BorderTypes> = {
  [BorderTypes.BORDER_CONSTANT]: 'BORDER_CONSTANT',
  [BorderTypes.BORDER_REPLICATE]: 'BORDER_REPLICATE',
  [BorderTypes.BORDER_REFLECT]: 'BORDER_REFLECT',
  [BorderTypes.BORDER_WRAP]: 'BORDER_WRAP',
  [BorderTypes.BORDER_DEFAULT]: 'BORDER_DEFAULT',
  [BorderTypes.BORDER_TRANSPARENT]: 'BORDER_TRANSPARENT',
  [BorderTypes.BORDER_ISOLATED]: 'BORDER_ISOLATED',
};

export const MorphShapeNames: Record<number, keyof typeof MorphShapes> = {
  [MorphShapes.MORPH_CROSS]: 'MORPH_CROSS',
  [MorphShapes.MORPH_ELLIPSE]: 'MORPH_ELLIPSE',
  [MorphShapes.MORPH_RECT]: 'MORPH_RECT',
};

export type OCVIntrisicImageEffects = {
  bilateralFilter: BilateralFilterOptions;
  blur: BlurOptions;
  boxFilter: BoxFilterOptions;
  dilate: DilateOptions;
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

export type MorphShape = {
  [K in keyof typeof MorphShapes]: typeof MorphShapes[K];
}[keyof typeof MorphShapes];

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

export interface DilateOptions {
  kshape?: MorphShape;
  ksizeWidth?: number;
  ksizeHeight?: number;
  anchorPointX?: number;
  anchorPointY?: number;
  iterations?: number;
  borderType?: BorderType;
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
