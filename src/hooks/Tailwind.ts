import twrnc, { useDeviceContext } from 'twrnc';

export function useTailwind() {
  useDeviceContext(twrnc);
  return twrnc;
}
