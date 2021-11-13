import { BorderTypes } from '../native/OCVImage';

const effectSpecs: Array<PhotoEffectSpec> = [
  {
    configurable: true,
    name: 'blur',
    defaultOptions: {
      anchorPointX: -1,
      anchorPointY: -1,
      borderType: BorderTypes.BORDER_DEFAULT,
      kernelSizeHeight: 3,
      kernelSizeWidth: 3,
      numberOfPasses: 1,
    },
  },
  { configurable: false, name: 'flip' },
  { configurable: false, name: 'fliph' },
  { configurable: false, name: 'flipv' },
  { configurable: false, name: 'grayscale' },
];

export default effectSpecs;
