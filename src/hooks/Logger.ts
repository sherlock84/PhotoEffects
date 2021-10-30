import { BrowserConsoleAppender, getLogger as log4javascriptGetLogger, Level, PatternLayout } from 'log4javascript';
import React from 'react';

export function useLogger(loggerName?: string, logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  return React.useRef(getLogger(loggerName, logLevel));
}

export function getLogger(loggerName?: string, logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  const appender = new BrowserConsoleAppender();
  appender.setLayout(new PatternLayout('%d{yyyy-MM-dd HH:mm:ss.SSS} %p %c %m{2}%n'));
  const logger = log4javascriptGetLogger(loggerName);
  logger.addAppender(appender);
  logger.setLevel(logLevel);
  return logger;
}
