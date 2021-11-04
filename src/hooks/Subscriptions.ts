import React from 'react';
import { Observable, PartialObserver, share, Subscription } from 'rxjs';

export function useLayoutObserver<T>(observable: Observable<T>, ...observers: PartialObserver<T>[]) {
  const observableRef = React.useRef(observable.pipe(share()));

  React.useLayoutEffect(() => {
    const subscription = new Subscription();
    observers.forEach(observer => subscription.add(observableRef.current.subscribe(observer)));
    return () => subscription.unsubscribe();
  }, [observers]);

  React.useLayoutEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}

export function useLayoutSubscriber<T>(observable: Observable<T>, ...subscribers: ((value: T) => void)[]) {
  const observableRef = React.useRef(observable.pipe(share()));

  React.useLayoutEffect(() => {
    const subscription = new Subscription();
    subscribers.forEach(subscriber => subscription.add(observableRef.current.subscribe(subscriber)));
    return () => subscription.unsubscribe();
  }, [subscribers]);

  React.useLayoutEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}

export function useObserver<T>(observable: Observable<T>, ...observers: PartialObserver<T>[]) {
  const observableRef = React.useRef(observable.pipe(share()));

  React.useEffect(() => {
    const subscription = new Subscription();
    observers
      .filter(observer => !!observer)
      .forEach(observer => subscription.add(observableRef.current.subscribe(observer)));
    return () => subscription.unsubscribe();
  }, [observers]);

  React.useEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}

export function useSubscriber<T>(observable: Observable<T>, ...subscribers: ((value: T) => void)[]) {
  const observableRef = React.useRef(observable.pipe(share()));

  React.useEffect(() => {
    const subscription = new Subscription();
    subscribers
      .filter(subscriber => !!subscriber)
      .forEach(subscriber => subscription.add(observableRef.current.subscribe(subscriber)));
    return () => subscription.unsubscribe();
  }, [subscribers]);

  React.useEffect(() => {
    const subscription = observableRef.current.subscribe();
    return () => subscription.unsubscribe();
  }, []);
}
