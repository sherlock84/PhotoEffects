import React from 'react';
import type { Observable, Observer } from 'rxjs';
import { share, Subscription } from 'rxjs';

export function useSubscriber<T>(observable: Observable<T>, subscriber: (value: T) => void): void;
export function useSubscriber<T>(observable: Observable<T>, subscriber: Partial<Observer<T>>): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s5: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s5: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s6: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s5: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s6: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s7: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s5: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s6: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s7: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s8: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
export function useSubscriber<T>(
  observable: Observable<T>,
  s1: ((value: T) => void) | Partial<Observer<T>>,
  s2: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s3: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s4: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s5: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s6: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s7: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s8: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
  s9: typeof s1 | (typeof s1 extends Function ? Partial<Observer<T>> : typeof s1),
): void;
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
