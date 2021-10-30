import {
  BrowserConsoleAppender,
  getDefaultLogger as _getDefaultLogger,
  getLogger as _getLogger,
  getRootLogger as _getRootLogger,
  Level,
  Logger,
  PatternLayout,
} from 'log4javascript';
import React from 'react';

export function useDefaultLogger(logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return React.useRef(getDefaultLogger(logLevel)).current;
}

export function useLogger(loggerName?: string, logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return React.useRef(getLogger(loggerName, logLevel)).current;
}

export function useRootLogger(logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return React.useRef(getRootLogger(logLevel)).current;
}

export function getDefaultLogger(logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return configure(_getDefaultLogger(), logLevel);
}

export function getLogger(loggerName?: string, logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return configure(_getLogger(loggerName), logLevel);
}

export function getRootLogger(logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return configure(_getRootLogger(), logLevel);
}

function configure(logger: Logger, logLevel: Level) {
  const appender = new BrowserConsoleAppender();
  appender.setLayout(new PatternLayout('%d{yyyy-MM-dd HH:mm:ss.SSS} %p %c %m{2}%n'));
  logger.addAppender(appender);
  logger.setLevel(logLevel);
  return logger;
}
