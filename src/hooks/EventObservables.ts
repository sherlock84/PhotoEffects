import React from 'react';
import { Subject, Subscription } from 'rxjs';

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

  type EventHandlerType = EventHandler extends () => any ? () => any : EventHandler;
  const subjectRef = React.useRef(new Subject<EventType>());
  const handleEvent = React.useCallback((args: EventType) => {
    subjectRef.current.next(args);
  }, []);

  React.useEffect(() => {
    const subscription = new Subscription();
    if (eventHandler) {
      subscription.add(subjectRef.current.subscribe(event => eventHandler(event)));
    }

    return function () {
      subscription.unsubscribe();
    };
  }, [eventHandler]);

  return [subjectRef.current.asObservable(), handleEvent] as const;
}
