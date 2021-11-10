import React from 'react';
import type { Observable, Observer } from 'rxjs';
import { share, Subscription } from 'rxjs';

export function useSubscriber<T>(observable: Observable<T>, subscriber: (value: T) => void): void;
export function useSubscriber<T>(observable: Observable<T>, subscriber: Partial<Observer<T>>): void;
export function useSubscriber<T>(observable: Observable<T>, ...subscribers: ((value: T) => void)[]): void;
export function useSubscriber<T>(observable: Observable<T>, ...subscribers: Partial<Observer<T>>[]): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  ...subscribers: (((value: T) => void) | Partial<Observer<T>>)[]
) {
  const observableRef = React.useRef(observable.pipe(share()));

  React.useLayoutEffect(() => {
    const subscription = new Subscription();
    subscribers
      .filter(subscriber => !!subscriber)
      .forEach(subscriber => subscription.add(observableRef.current.subscribe(subscriber as any)));
    return () => subscription.unsubscribe();
  }, [subscribers]);

  React.useEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}
