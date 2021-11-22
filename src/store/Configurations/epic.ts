import AsyncStorage from '@react-native-async-storage/async-storage';
import { AnyAction } from '@reduxjs/toolkit';
import { combineEpics, Epic, ofType } from 'redux-observable';
import { catchError, from, map, mapTo, switchMap, switchMapTo } from 'rxjs';
import {
  ConfigurationsActions,
  loadConfigurations,
  loadConfigurationsFulfilled,
  loadConfigurationsRejected,
  persistentConfigurationKeys,
  saveConfigurations,
  saveConfigurationsFulfilled,
} from './store';

const loadEpic: Epic<AnyAction, ConfigurationsActions, DefaultRootState> = actions$ =>
  actions$.pipe(
    ofType(loadConfigurations.type),
    switchMapTo(
      from(AsyncStorage.multiGet(persistentConfigurationKeys)).pipe(
        map(keyValuePairs =>
          keyValuePairs.reduce<PersistentConfigurationState>(
            (current, keyValue) => ({ ...current, [keyValue[0]]: keyValue[1] }),
            {},
          ),
        ),
        map(persistentConfigurations => loadConfigurationsFulfilled(persistentConfigurations)),
        catchError(error => [loadConfigurationsRejected({ error })]),
      ),
    ),
  );

const saveEpic: Epic<AnyAction, ConfigurationsActions, DefaultRootState> = actions$ =>
  actions$.pipe(
    ofType(saveConfigurations.type),
    map(({ payload }) =>
      Object.keys(payload)
        .filter(isKeyOfPersistentConfigurationState)
        .map(key => [key, String(payload[key])]),
    ),
    switchMap(keyValuePairs =>
      from(AsyncStorage.multiSet(keyValuePairs)).pipe(
        mapTo(
          keyValuePairs.reduce<PersistentConfigurationState>(
            (current, keyValue) => ({ ...current, [keyValue[0]]: keyValue[1] }),
            {},
          ),
        ),
        map(persistentConfigurations => saveConfigurationsFulfilled(persistentConfigurations)),
        catchError(error => [loadConfigurationsRejected({ error })]),
      ),
    ),
  );

export default combineEpics(loadEpic, saveEpic);

function isKeyOfPersistentConfigurationState(key: string): key is keyof PersistentConfigurationState {
  return persistentConfigurationKeys.includes(key as keyof PersistentConfigurationState);
}
