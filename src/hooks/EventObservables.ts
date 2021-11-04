import React from 'react';
import { Subject, Subscription } from 'rxjs';

export function useEventObservable<
  EventHandler extends (event: EventArgs) => any,
  EventArgs = EventHandler extends () => any
    ? void
    : EventHandler extends (event: infer Event) => any
    ? Event
    : unknown,
>(...eventHandlers: EventHandler[]) {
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

  return [observable, emitEvent] as const;
}
