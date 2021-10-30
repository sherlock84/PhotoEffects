import { BrowserConsoleAppender, getLogger, Level, PatternLayout } from 'log4javascript';
import React from 'react';

export default function useLogger(loggerName?: string, logLevel = __DEV__ ? Level.ALL : Level.ERROR) {
  const loggerRef = React.useRef(getLogger(loggerName));
  React.useEffect(() => {
    const appender = new BrowserConsoleAppender();
    appender.setLayout(new PatternLayout('%d{yyyy-MM-dd HH:mm:ss.SSS} %p %m{3}%n'));
    loggerRef.current.addAppender(appender);
    loggerRef.current.setLevel(logLevel);
  }, [logLevel]);
  return loggerRef.current;
}
