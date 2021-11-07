import React from 'react';
import { Animated } from 'react-native';

export type AnimatedEventMapping<Event> = {
  [K in keyof Event]: AnimatedEventMapping<Partial<Event[K]>> | Animated.Value;
};

export function useAnimatedEvent<Event, SyntheticEvent = Event>(
  mappings: Array<AnimatedEventMapping<Event> | null>,
  config: Animated.EventConfig<SyntheticEvent> = { useNativeDriver: true },
) {
  const eventRef = React.useRef(Animated.event(mappings, config));
  return eventRef.current;
}
