import { createAction, createSelector, createSlice, Selector } from '@reduxjs/toolkit';
import { useSelector } from 'react-redux';

const initialState: ConfigurationState = {
  isPending: false,
  modalHeaderTransparency: 100,
  modalTransparency: 80,
};

export const loadConfigurations = createAction('configurations/loadConfigurations');
export const loadConfigurationsFulfilled = createAction(
  'configurations/loadConfigurations/fulfilled',
  (configurations: PersistentConfigurationState) => ({
    payload: configurations,
  }),
);
export const loadConfigurationsRejected = createAction('configurations/loadConfigurations/rejected', (error?: any) => ({
  payload: { error },
}));
export const saveConfigurations = createAction(
  'configurations/saveConfigurations',
  (configurations: PersistentConfigurationState) => ({
    payload: configurations,
  }),
);
export const saveConfigurationsFulfilled = createAction(
  'configurations/saveConfigurations/fulfilled',
  (configurations: PersistentConfigurationState) => ({
    payload: configurations,
  }),
);
export const saveConfigurationsRejected = createAction('configurations/saveConfigurations/rejected', (error?: any) => ({
  payload: { error },
}));
export type ConfigurationsActions =
  | ReturnType<typeof loadConfigurations>
  | ReturnType<typeof loadConfigurationsFulfilled>
  | ReturnType<typeof loadConfigurationsRejected>
  | ReturnType<typeof saveConfigurations>
  | ReturnType<typeof saveConfigurationsFulfilled>
  | ReturnType<typeof saveConfigurationsRejected>;

const configurations = createSlice({
  name: 'configurations',
  initialState,
  reducers: {},
  extraReducers: builder =>
    builder
      .addCase(loadConfigurations, state => {
        state.isPending = true;
      })
      .addCase(loadConfigurationsFulfilled, (state, { payload }) => {
        state.modalHeaderTransparency =
          (payload.modalHeaderTransparency && Number(payload.modalHeaderTransparency)) ||
          initialState.modalHeaderTransparency;
        state.modalTransparency =
          (payload.modalTransparency && Number(payload.modalTransparency)) || initialState.modalTransparency;
        state.isPending = false;
      })
      .addCase(loadConfigurationsRejected, (state, { payload }) => {
        state.error = payload.error;
        state.isPending = false;
      })
      .addCase(saveConfigurations, state => {
        state.isPending = true;
      })
      .addCase(saveConfigurationsFulfilled, (state, { payload }) => {
        if (payload.modalHeaderTransparency) {
          state.modalHeaderTransparency = Number(payload.modalHeaderTransparency);
        }
        if (payload.modalTransparency) {
          state.modalTransparency = Number(payload.modalTransparency);
        }
        state.isPending = false;
      })
      .addCase(saveConfigurationsRejected, (state, { payload }) => {
        state.error = payload.error;
        state.isPending = false;
      }),
});

export default configurations.reducer;
export const persistentConfigurationKeys = Object.keys(initialState).filter(
  key => !['error', 'isPending'].includes(key),
) as Array<keyof PersistentConfigurationState>;

export type ConfigurationActions = {
  [Action in keyof typeof configurations.actions]: ReturnType<typeof configurations.actions[Action]>;
}[keyof typeof configurations.actions];

const selectSlice: Selector<DefaultRootState, ConfigurationState> = state => state.configurations;
const selectIsPending = createSelector(selectSlice, state => state.isPending);
const selectModalHeaderTransparency = createSelector(selectSlice, state => state.modalHeaderTransparency);
const selectModalTransparency = createSelector(selectSlice, state => state.modalTransparency);
export const useConfigurationsPendingIndicator = () => useSelector(selectIsPending);
export const useModalHeaderTransparencyConfig = () => useSelector(selectModalHeaderTransparency);
export const useModalTransparencyConfig = () => useSelector(selectModalTransparency);
