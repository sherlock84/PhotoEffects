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
import { useSelector } from 'react-redux';
import { Epic } from 'redux-observable';
import { EMPTY } from 'rxjs';
import { OCVImageEffect, OCVIntrisicImageEffects } from '../native/OCVImage';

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
      effect.options = { ...currentEffect.options, ...effect.options };
      state.effects[index] = { ...currentEffect, ...effect };
    },
  },
});

export default photoEditor.reducer;
export const { addEffect, clearViewState, removeEffect, updateEffect } = photoEditor.actions;

export const photoEditorEpic: Epic<AnyAction, AnyAction, DefaultRootState> = () => EMPTY;

const selectSlice: Selector<DefaultRootState, PhotoEditorState> = state => state.photoEditor;
const selectEffects = createSelector(selectSlice, state => state.effects);
const selectNativeEffects = createSelector(selectEffects, effects =>
  effects.filter(effect => effect.enabled).map(({ name, options }) => ({ name, options } as OCVImageEffect)),
);
export const usePhotoEffects = () => useSelector(selectEffects);
export const useNativePhotoEffects = () => useSelector(selectNativeEffects);
export function usePhotoEffectAtIndexAs<Name extends keyof OCVIntrisicImageEffects>(index: number) {
  return useSelector(selectEffects)[index] as PhotoEffect<Name>;
}
