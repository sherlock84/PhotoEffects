import { DefaultNamespace, Namespace, useTranslation, UseTranslationOptions } from 'react-i18next';
import { map } from 'rxjs';
import { useValueObservable } from './Observables';

export function useTranslationObservable<N extends Namespace = DefaultNamespace>(
  ns?: N | Readonly<N>,
  options?: UseTranslationOptions,
) {
  const i18n$ = useValueObservable(useTranslation(ns, options));
  return i18n$.pipe(map(({ t }) => t));
}
