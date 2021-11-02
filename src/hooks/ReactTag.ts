import React from 'react';
import { findNodeHandle } from 'react-native';

export function useReactTag<
  TComponent extends null | number | React.Component<any, any> | React.ComponentClass<any>,
>() {
  const componentRef = React.useRef<TComponent>(null);
  const reactTagRef = React.useRef<number>();

  React.useEffect(() => {
    reactTagRef.current = findNodeHandle(componentRef.current) || undefined;
  }, []);

  return [reactTagRef, componentRef] as const;
}
