import React from 'react';
import { Subject, Subscription } from 'rxjs';

export function useEventObservable<EventArgs, EventHandler extends (event: EventArgs) => any>(
  ...eventHandlers: EventHandler[]
) {
  const subjectRef = React.useRef(new Subject<EventArgs>());
  const handleEvent = React.useCallback((event: EventArgs) => subjectRef.current.next(event), []);
  const observable = React.useMemo(() => subjectRef.current.asObservable(), []);

  React.useEffect(() => {
    const subscription = new Subscription();
    eventHandlers
      .filter(eventHandler => typeof eventHandler === 'function')
      .forEach(eventHandler => subscription.add(subjectRef.current.subscribe(eventHandler)));
    return () => subscription.unsubscribe();
  }, [eventHandlers]);

  return [observable, handleEvent] as const;
}
