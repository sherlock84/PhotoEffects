import { BorderTypes, MorphShapes } from '../native/OCVImage';

const effectSpecs: Array<PhotoEffectSpec> = [
  {
    name: 'bilateralFilter',
    defaultOptions: {
      d: 5,
      sigmaColor: 160,
      sigmaSpace: 160,
      borderType: BorderTypes.BORDER_DEFAULT,
      iterations: 1,
    },
    optionsScreenRoute: 'BilateralFilterOptions',
  },
  {
    name: 'blur',
    defaultOptions: {
      anchorPointX: -1,
      anchorPointY: -1,
      borderType: BorderTypes.BORDER_DEFAULT,
      ksizeHeight: 3,
      ksizeWidth: 3,
      iterations: 1,
    },
    optionsScreenRoute: 'BlurOptions',
  },
  {
    name: 'boxFilter',
    defaultOptions: {
      ddepth: -1,
      ksizeHeight: 3,
      ksizeWidth: 3,
      anchorPointX: -1,
      anchorPointY: -1,
      normalize: true,
      borderType: BorderTypes.BORDER_DEFAULT,
      iterations: 1,
    },
    optionsScreenRoute: 'BoxFilterOptions',
  },
  {
    name: 'dilate',
    defaultOptions: {
      kshape: MorphShapes.MORPH_CROSS,
      ksizeWidth: 3,
      ksizeHeight: 3,
      anchorPointX: -1,
      anchorPointY: -1,
      iterations: 1,
      borderType: BorderTypes.BORDER_DEFAULT,
    },
    optionsScreenRoute: 'DilateOptions',
  },
  {
    name: 'flip',
    defaultOptions: { flipCode: -1 },
    optionsScreenRoute: 'FlipOptions',
  },
  { name: 'grayscale' },
  {
    name: 'GaussianBlur',
    defaultOptions: {
      borderType: BorderTypes.BORDER_DEFAULT,
      ksizeHeight: 5,
      ksizeWidth: 5,
      sigmaX: 0,
      sigmaY: 0,
      iterations: 1,
    },
    optionsScreenRoute: 'GaussianBlurOptions',
  },
  {
    name: 'medianBlur',
    defaultOptions: {
      ksize: 3,
      iterations: 1,
    },
    optionsScreenRoute: 'MedianBlurOptions',
  },
];

export default effectSpecs;
