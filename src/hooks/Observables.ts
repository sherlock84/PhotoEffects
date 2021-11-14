import React from 'react';
import { BehaviorSubject, Observable, ReplaySubject, Subject, Subscription } from 'rxjs';

export function useMountedObservable(): Observable<void> {
  const [event$, emit] = useEventObservable<void>();
  React.useEffect(() => {
    emit();
  }, [emit]);
  return event$;
}

export function useUnmountedObservable() {
  const subjectRef = React.useRef(new Subject<void>());
  const observable = React.useMemo(() => subjectRef.current.asObservable(), []);
  React.useEffect(() => {
    const subject = subjectRef.current;
    return () => {
      subject.next();
      subject.complete();
    };
  }, []);
  return observable;
}

export function useBehaviorSubject<Value>(value: Value) {
  const behaviorSubjectRef = React.useRef(new BehaviorSubject(value));
  return behaviorSubjectRef.current;
}

export function useEventObservable<EventArgs>(...eventHandlers: (((event: EventArgs) => any) | undefined)[]) {
  const subjectRef = React.useRef(new Subject<EventArgs>());
  const emitEvent = React.useCallback((event: EventArgs) => subjectRef.current.next(event), []);
  const observable = React.useMemo(() => subjectRef.current.asObservable(), []);

  React.useEffect(() => {
    const subscription = new Subscription();
    eventHandlers
      .filter(eventHandler => typeof eventHandler === 'function')
      .forEach(eventHandler => subscription.add(subjectRef.current.subscribe(eventHandler)));
    return () => subscription.unsubscribe();
  }, [eventHandlers]);

  React.useEffect(() => {
    const subject = subjectRef.current;
    return () => subject.complete();
  }, []);

  return [observable, emitEvent] as const;
}

export function useInputValueObservable<Value>(defaultValue: Value): [Value, (value: Value) => void, Observable<Value>];
export function useInputValueObservable<Value>(defaultValue?: Value) {
  const state$ = useStateBehavior(defaultValue);
  const onChange = React.useCallback(
    (value: Value) => {
      state$.next(value);
    },
    [state$],
  );
  const observable = React.useMemo(() => state$.asObservable(), [state$]);
  return [state$.value, onChange, observable] as const;
}

export function useStateBehavior<TState>(): BehaviorSubject<TState | undefined>;
export function useStateBehavior<TState>(initialState: TState | (() => TState)): BehaviorSubject<TState>;
export function useStateBehavior<TState>(initialState?: TState | (() => TState)) {
  const [state, setState] = React.useState<TState | undefined>(initialState);
  const behaviorSubjectRef = React.useRef(new BehaviorSubject<TState | undefined>(state));

  React.useEffect(() => {
    if (state !== behaviorSubjectRef.current.value) {
      behaviorSubjectRef.current.next(state);
    }
  }, [state]);

  React.useEffect(() => {
    const subscription = behaviorSubjectRef.current.subscribe(setState);
    return () => subscription.unsubscribe();
  }, [setState]);

  return behaviorSubjectRef.current;
}

export function useValueObservable<Value>(value: Value) {
  const subjectRef = React.useRef(new ReplaySubject<Value>(1));
  React.useEffect(() => {
    const subject = subjectRef.current;
    return () => subject.complete();
  }, []);
  React.useEffect(() => {
    subjectRef.current.next(value);
  }, [value]);

  return React.useMemo(() => subjectRef.current.asObservable(), []);
}
