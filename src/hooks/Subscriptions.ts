import React from 'react';
import { Observable, PartialObserver, Subscription } from 'rxjs';

export function useObserver<T>(observable: Observable<T>, ...observers: PartialObserver<T>[]) {
  const observableRef = React.useRef(observable);

  React.useEffect(() => {
    const subscription = new Subscription();
    observers.forEach(observer => subscription.add(observableRef.current.subscribe(observer)));
    return () => subscription.unsubscribe();
  }, [observers]);

  React.useEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}

export function useSubscriber<T>(observable: Observable<T>, ...subscribers: ((value: T) => void)[]) {
  const observableRef = React.useRef(observable);

  React.useEffect(() => {
    const subscription = new Subscription();
    subscribers.forEach(subscriber => subscription.add(observableRef.current.subscribe(subscriber)));
    subscription.add(observableRef.current.subscribe());
    return () => subscription.unsubscribe();
  }, [subscribers]);

  React.useEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}
