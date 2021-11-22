import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import { combineLatestWith } from 'rxjs';
import ListItemInput from '../../../../components/ListItemInput';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { BorderTypeNames, BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch } from '../../../../store';
import { updateEffect, usePhotoEffectAtIndexAs } from '../../../../store/PhotoEditor';

const BilateralFilterOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'BilateralFilterOptions'>>();
  const effect = usePhotoEffectAtIndexAs<'bilateralFilter'>(params.index);

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [t, effect]);

  const [_d, onDChange, d$] = useInputValueObservable(
    typeof effect.options?.d === 'undefined' ? effect.defaultOptions?.d || 5 : effect.options.d,
  );
  const [_sigmaColor, onSigmaColorChange, sigmaColor$] = useInputValueObservable(
    typeof effect.options?.sigmaColor === 'undefined'
      ? effect.defaultOptions?.sigmaColor || 160
      : effect.options.sigmaColor,
  );
  const [_sigmaSpace, onSigmaSpaceChange, sigmaSpace$] = useInputValueObservable(
    typeof effect.options?.sigmaSpace === 'undefined'
      ? effect.defaultOptions?.sigmaSpace || 160
      : effect.options.sigmaSpace,
  );
  const [_iterations, onIterationsChange, iterations$] = useInputValueObservable(
    typeof effect.options?.iterations === 'undefined'
      ? effect.defaultOptions?.iterations || 1
      : effect.options.iterations,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    d$.pipe(combineLatestWith(sigmaColor$, sigmaSpace$, iterations$)),
    React.useCallback(
      ([d, sigmaColor, sigmaSpace, iterations]) => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                d,
                sigmaColor,
                sigmaSpace,
                iterations,
              },
            },
            index: params.index,
          }),
        );
      },
      [dispatch, params.index],
    ),
  );

  const navigation = useNavigation<ManageEffectsNavigations>();

  return (
    <ScrollView style={tw`flex-1 bg-transparent`}>
      <View style={tw`flex-row px-5 pt-5`}>
        <Text style={tw`text-base text-black/50 dark:text-white/50`}>
          {t(`${effect.name}_HelperText`)} {t('FurtherInfo')}
          <Text onPress={openDocumentationLink} style={[{ color: linkColor }, tw`text-base underline`]}>
            {t('OpenCVDocumentation')}
          </Text>
          .
        </Text>
      </View>
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 15,
          step: 1,
          value: _d,
          onSlidingComplete: onDChange,
        }}
        helperText={t('BilateralFilterOptionsDHelperText')}
        label={t('BilateralFilterOptionsDLabel')}
        showValueLabel
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 0,
          maximumValue: 200,
          step: 0.1,
          value: _sigmaColor,
          onSlidingComplete: onSigmaColorChange,
        }}
        helperText={t('BilateralFilterOptionsSigmaColorHelperText')}
        label={t('BilateralFilterOptionsSigmaColorLabel')}
        showValueLabel
        valueLabelFormat={value => value.toFixed(1)}
        valueLabelProps={{ style: tw`w-10 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 0,
          maximumValue: 200,
          step: 0.1,
          value: _sigmaSpace,
          onSlidingComplete: onSigmaSpaceChange,
        }}
        helperText={t('BilateralFilterOptionsSigmaSpaceHelperText')}
        label={t('BilateralFilterOptionsSigmaSpaceLabel')}
        showValueLabel
        valueLabelFormat={value => value.toFixed(1)}
        valueLabelProps={{ style: tw`w-10 text-right` }}
      />
      <ListItemInput
        bottomDivider
        inputProps={{
          defaultValue: t(
            BorderTypeNames[
              effect.options?.borderType || effect.defaultOptions?.borderType || BorderTypes.BORDER_DEFAULT
            ],
          ),
          editable: false,
          pointerEvents: 'none',
        }}
        hasMoreOptions
        helperText={t('BilateralFilterOptionsBorderTypeHelperText')}
        label={t('BilateralFilterOptionsBorderTypeLabel')}
        onPress={() => navigation.navigate('BilateralFilterOptionsBorderTypePicker', { index: params.index })}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 10,
          step: 1,
          value: _iterations,
          onSlidingComplete: onIterationsChange,
        }}
        helperText={t('BilateralFilterOptionsIterationsHelperText')}
        label={t('BilateralFilterOptionsIterationsLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default React.memo(BilateralFilterOptionsScreen);
