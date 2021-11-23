import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView, View } from 'react-native';
import { ListItem } from 'react-native-elements';
import { combineLatest, map } from 'rxjs';
import ListItemSliderInput from '../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../hooks';
import {
  saveConfigurations,
  useAppDispatch,
  useModalHeaderTransparencyConfig,
  useModalTransparencyConfig,
} from '../store';

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const tw = useTailwind();
  const dispatch = useAppDispatch();
  const [_modalTransparency, onModalTransparencyChange, modalTransparency$] = useInputValueObservable(
    useModalTransparencyConfig(),
  );
  const [_modalHeaderTransparency, onModalHeaderTransparencyChange, modalHeaderTransparency$] = useInputValueObservable(
    useModalHeaderTransparencyConfig(),
  );
  useSubscriber(
    combineLatest([modalTransparency$, modalHeaderTransparency$]).pipe(
      map(([modalTransparency, modalHeaderTransparency]) => [
        String(modalTransparency),
        String(modalHeaderTransparency),
      ]),
    ),
    React.useCallback(
      ([modalTransparency, modalHeaderTransparency]) => {
        dispatch(saveConfigurations({ modalTransparency, modalHeaderTransparency }));
      },
      [dispatch],
    ),
  );
  return (
    <ScrollView style={tw`flex-1 dark:bg-black/5 bg-white/5`}>
      <ListItem hasTVPreferredFocus tvParallaxProperties containerStyle={tw`bg-transparent`}>
        <ListItem.Content>
          <ListItem.Title style={tw`dark:text-white text-black`}>{t('AppearanceOfModals')}</ListItem.Title>
        </ListItem.Content>
      </ListItem>
      <View
        style={tw`border mx-3 overflow-hidden dark:bg-black bg-white dark:border-white/10 border-black/10 rounded-lg`}
      >
        <ListItemSliderInput
          bottomDivider
          inputProps={{
            minimumValue: 0,
            maximumValue: 100,
            step: 1,
            value: _modalHeaderTransparency,
            onSlidingComplete: onModalHeaderTransparencyChange,
          }}
          helperText={t('ModalHeaderTransparencyHelperText')}
          label={t('ModalHeaderTransparencyLabel')}
          showValueLabel
          valueLabelFormat={value => `${value}%`}
          valueLabelProps={{ style: tw`w-10 text-right` }}
        />
        <ListItemSliderInput
          inputProps={{
            minimumValue: 0,
            maximumValue: 100,
            step: 1,
            value: _modalTransparency,
            onSlidingComplete: onModalTransparencyChange,
          }}
          helperText={t('ModalTransparencyHelperText')}
          label={t('ModalTransparencyLabel')}
          showValueLabel
          valueLabelFormat={value => `${value}%`}
          valueLabelProps={{ style: tw`w-10 text-right` }}
        />
      </View>
    </ScrollView>
  );
};

export default React.memo(SettingsScreen);
