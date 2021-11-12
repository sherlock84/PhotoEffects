import { AnyAction, configureStore } from '@reduxjs/toolkit';
import { TypedUseSelectorHook, useDispatch, useSelector } from 'react-redux';
import { combineEpics, createEpicMiddleware, StateObservable } from 'redux-observable';
import { catchError, Observable } from 'rxjs';
import { getLogger } from '../hooks';
import photoEditor, { photoEditorEpic } from './PhotoEditor';

const epicMiddleware = createEpicMiddleware<AnyAction, AnyAction, RootState>();
const store = configureStore({
  reducer: { photoEditor },
  middleware: getDefaultMiddleware => getDefaultMiddleware({ thunk: false }).concat(epicMiddleware),
});

export type AppDispatch = typeof store.dispatch;
export const useAppDispatch = () => useDispatch<AppDispatch>();
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
export default store;

const rootEpic = combineEpics(photoEditorEpic);

const logger = getLogger('RootEpic');

epicMiddleware.run((action$: Observable<AnyAction>, store$: StateObservable<RootState>, dependencies: any) =>
  rootEpic(action$, store$, dependencies).pipe(
    catchError((error, caught) => {
      logger.error(`Uncaught error from Redux epics: ${error}`);
      return caught;
    }),
  ),
);
