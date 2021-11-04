import React from 'react';
import { useTranslation } from 'react-i18next';
import { Alert } from 'react-native';
import { combineLatest, defaultIfEmpty, EMPTY, iif, mergeMap, mergeMapTo, Observable, of, tap } from 'rxjs';
import { getLogger } from './Logger';

const logger = getLogger('DefaultErrorHandler');

export function useShowAlertErrorCatcher(
  handleUserFeedback?: (userFeedback$: Observable<string | undefined>) => Observable<any>,
  errorToTitle?: (error: any) => Observable<string>,
  errorToMessage?: (error: any) => Observable<string>,
) {
  const { t } = useTranslation();
  const callUserFeedbackHandler = React.useCallback(
    (feedback$: Observable<string | undefined>) =>
      iif(() => typeof handleUserFeedback === 'function', handleUserFeedback!(feedback$), feedback$),
    [handleUserFeedback],
  );
  const mapErrorToTitle = React.useCallback(
    (error: any) =>
      iif(
        () => typeof errorToTitle === 'function',
        errorToTitle!(error).pipe(defaultIfEmpty(t('GenericErrorTitle'))),
        of(t('GenericErrorTitle')),
      ),
    [errorToTitle, t],
  );
  const mapErrorToMessage = React.useCallback(
    (error: any) =>
      iif(
        () => typeof errorToMessage === 'function',
        errorToMessage!(error).pipe(defaultIfEmpty(t('GenericErrorMessage'))),
        of(t('GenericErrorMessage')),
      ),
    [errorToMessage, t],
  );
  const handleError = React.useCallback(
    (error: any) =>
      of(error).pipe(
        tap(() => logger.debug('An error has occurred.', error)),
        mergeMapTo(combineLatest([mapErrorToTitle(error), mapErrorToMessage(error)])),
        mergeMap(([title, message]) => showAlert(title, message, t('OK'))),
        callUserFeedbackHandler,
        mergeMapTo(EMPTY),
      ),
    [callUserFeedbackHandler, mapErrorToMessage, mapErrorToTitle, t],
  );
  return handleError;
}

function showAlert(title: string, message: string, text = 'OK') {
  return new Promise<string | undefined>(onPress => {
    Alert.alert(title, message, [{ text, onPress }]);
  });
}
