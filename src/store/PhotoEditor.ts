import {
  AnyAction,
  CaseReducer,
  createSelector,
  createSlice,
  current,
  PayloadAction,
  Selector,
  SliceCaseReducers,
} from '@reduxjs/toolkit';
import { Epic } from 'redux-observable';
import { EMPTY } from 'rxjs';
import { OCVImageEffect } from '../native/OCVImage';

interface PhotoEditorCaseReducers extends SliceCaseReducers<PhotoEditorState> {
  addEffect: CaseReducer<PhotoEditorState, PayloadAction<{ effect: PhotoEffect }>>;
  clearViewState: CaseReducer<PhotoEditorState>;
  removeEffect: CaseReducer<PhotoEditorState, PayloadAction<{ effect: PhotoEffect; index: number }>>;
  updateEffect: CaseReducer<PhotoEditorState, PayloadAction<{ effect: Partial<PhotoEffect>; index: number }>>;
}

const initialState: PhotoEditorState = {
  effects: [],
};

const photoEditor = createSlice<PhotoEditorState, PhotoEditorCaseReducers>({
  name: 'photoEditor',
  initialState,
  reducers: {
    addEffect(state, { payload: { effect } }) {
      state.effects.push({ enabled: true, ...effect });
    },
    clearViewState(state) {
      state.effects = [];
    },
    removeEffect(state, { payload: { index } }) {
      state.effects.splice(index, 1);
    },
    updateEffect(state, { payload: { effect, index } }) {
      const currentEffect = current(state.effects[index]);
      state.effects[index] = { ...currentEffect, ...effect };
    },
  },
});

export default photoEditor.reducer;
export const { addEffect, clearViewState, removeEffect, updateEffect } = photoEditor.actions;

export const photoEditorEpic: Epic<AnyAction, AnyAction, RootState> = () => EMPTY;

const selectSlice: Selector<RootState, PhotoEditorState> = state => state.photoEditor;
export const selectEffects = createSelector(selectSlice, state => state.effects);
export const selectNativeEffects = createSelector(selectEffects, effects =>
  effects
    .filter(effect => effect.enabled)
    .map<OCVImageEffect>(({ name, options }) => {
      switch (name) {
        case 'rotate':
          return { name, options: { angle: Number(options?.angle?.valueAsString) || 0 } };
        default:
          return name;
      }
    }),
);
