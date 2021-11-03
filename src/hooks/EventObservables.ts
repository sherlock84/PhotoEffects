import React from 'react';
import { Subject } from 'rxjs';

export function useEventObservable<EventHandler extends (...args: any[]) => any>(eventHandler?: EventHandler) {
  type EventType = EventHandler extends () => any
    ? void
    : EventHandler extends (event: infer Event) => any
    ? Event
    : EventHandler extends (e1: infer Event1, e2: infer Event2) => any
    ? [Event1, Event2]
    : EventHandler extends (e1: infer Event1, e2: infer Event2, e3: infer Event3) => any
    ? [Event1, Event2, Event3]
    : EventHandler extends (e1: infer Event1, e2: infer Event2, e3: infer Event3, e4: infer Event4) => any
    ? [Event1, Event2, Event3, Event4]
    : any[];

  const subjectRef = React.useRef(new Subject<EventType>());
  const handleEvent = React.useCallback(
    (event: EventType) => {
      typeof eventHandler === 'function' && eventHandler(event);
      subjectRef.current?.next(event);
    },
    [eventHandler],
  );
  const observable = React.useMemo(() => subjectRef.current.asObservable(), []);

  React.useEffect(() => {
    const subscription = subjectRef.current.subscribe();

    return function () {
      subscription.unsubscribe();
    };
  }, [eventHandler]);

  return [observable, handleEvent] as const;
}
