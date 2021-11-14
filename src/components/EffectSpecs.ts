import { BorderTypes } from '../native/OCVImage';

const effectSpecs: Array<PhotoEffectSpec> = [
  {
    name: 'blur',
    defaultOptions: {
      anchorPointX: -1,
      anchorPointY: -1,
      borderType: BorderTypes.BORDER_DEFAULT,
      kernelSizeHeight: 3,
      kernelSizeWidth: 3,
      numberOfPasses: 1,
    },
    optionsScreenRoute: 'BlurOptions',
  },
  { name: 'flip' },
  { name: 'fliph' },
  { name: 'flipv' },
  { name: 'grayscale' },
];

export default effectSpecs;
