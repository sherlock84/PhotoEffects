import { AnyAction, configureStore } from '@reduxjs/toolkit';
import { useDispatch } from 'react-redux';
import { combineEpics, createEpicMiddleware, StateObservable } from 'redux-observable';
import { catchError, Observable } from 'rxjs';
import { getLogger } from '../hooks';
import configurations, { configurationsEpic } from './Configurations';
import photoEditor, { photoEditorEpic } from './PhotoEditor';

const epicMiddleware = createEpicMiddleware<AnyAction, AnyAction, DefaultRootState>();
const store = configureStore({
  reducer: { configurations, photoEditor },
  middleware: getDefaultMiddleware => getDefaultMiddleware({ thunk: false }).concat(epicMiddleware),
});

export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export default store;
export * from './Configurations';
export * from './PhotoEditor';

const rootEpic = combineEpics(configurationsEpic, photoEditorEpic);

const logger = getLogger('RootEpic');

epicMiddleware.run((action$: Observable<AnyAction>, store$: StateObservable<DefaultRootState>, dependencies: any) =>
  rootEpic(action$, store$, dependencies).pipe(
    catchError((error, caught) => {
      logger.error(`Uncaught error from Redux epics: ${error}`);
      return caught;
    }),
  ),
);
