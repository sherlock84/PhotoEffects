import React from 'react';
import { BehaviorSubject, Observable, ReplaySubject, Subject } from 'rxjs';

export function useStateBehaviorSubject<TState>(): BehaviorSubject<TState | undefined>;
export function useStateBehaviorSubject<TState>(value: TState): BehaviorSubject<TState>;
export function useStateBehaviorSubject<TState>(value?: TState) {
  const [state, setState] = React.useState<TState | undefined>(value);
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

export function useStateObservable<TState>(): [
  Observable<TState | undefined>,
  React.Dispatch<React.SetStateAction<TState | undefined>>,
  TState | undefined,
];
export function useStateObservable<TState>(
  value: TState | (() => TState),
): [Observable<TState>, React.Dispatch<React.SetStateAction<TState>>, TState];
export function useStateObservable<TState>(value?: TState | (() => TState)) {
  const [state, setState] = React.useState<TState | undefined>(value);
  const subjectRef = React.useRef(new Subject<TState | undefined>());

  React.useEffect(() => {
    const subject = subjectRef.current;
    return function () {
      subject.complete();
    };
  }, []);

  React.useEffect(() => {
    subjectRef.current.next(state);
  }, [state]);

  return [subjectRef.current.asObservable(), setState, state] as const;
}

export function useStateReplaySubject<TState>(
  bufferSize?: number,
): [ReplaySubject<TState | undefined>, TState | undefined];
export function useStateReplaySubject<TState>(
  bufferSize: number,
  value: TState | (() => TState),
): [ReplaySubject<TState>, TState];
export function useStateReplaySubject<TState>(bufferSize = 0, value?: TState | (() => TState)) {
  const [state, setState] = React.useState<TState | undefined>(value);
  const subjectRef = React.useRef(new ReplaySubject<TState | undefined>(bufferSize));

  React.useEffect(() => {
    const subscription = subjectRef.current.subscribe(setState);
    return function () {
      subscription.unsubscribe();
    };
  }, [setState]);

  return [subjectRef.current, state] as const;
}

export function useStateSubject<TState>(): [Subject<TState | undefined>, TState | undefined];
export function useStateSubject<TState>(value: TState | (() => TState)): [Subject<TState>, TState];
export function useStateSubject<TState>(value?: TState | (() => TState)) {
  const [state, setState] = React.useState<TState | undefined>(value);
  const subjectRef = React.useRef(new Subject<TState | undefined>());

  React.useEffect(() => {
    const subscription = subjectRef.current.subscribe(setState);
    return function () {
      subscription.unsubscribe();
    };
  }, [setState]);

  return [subjectRef.current, state] as const;
}
