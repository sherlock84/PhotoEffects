import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, Text, View } from 'react-native';
import { combineLatestWith } from 'rxjs';
import ListItemInput from '../../../../components/ListItemInput';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { BorderTypeNames, BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch } from '../../../../store';
import { updateEffect, usePhotoEffectAtIndexAs } from '../../../../store/PhotoEditor';

const GaussianGaussianBlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'GaussianBlurOptions'>>();
  const effect = usePhotoEffectAtIndexAs<'GaussianBlur'>(params.index);

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [effect.name, t]);

  const [_sigmaX, onSigmaXChange, sigmaX$] = useInputValueObservable(
    typeof effect.options?.sigmaX === 'undefined' ? effect.defaultOptions?.sigmaX || 0 : effect.options.sigmaX,
  );
  const [_sigmaY, onSigmaYChange, sigmaY$] = useInputValueObservable(
    typeof effect.options?.sigmaY === 'undefined' ? effect.defaultOptions?.sigmaY || 0 : effect.options.sigmaY,
  );
  const [_ksizeWidth, onKsizeWidthChange, ksizeWidth$] = useInputValueObservable(
    typeof effect.options?.ksizeWidth === 'undefined'
      ? effect.defaultOptions?.ksizeWidth || 5
      : effect.options.ksizeWidth,
  );
  const [_ksizeHeight, onKsizeHeightChange, ksizeHeight$] = useInputValueObservable(
    typeof effect.options?.ksizeHeight === 'undefined'
      ? effect.defaultOptions?.ksizeHeight || 5
      : effect.options.ksizeHeight,
  );
  const [_iterations, onIterationsChange, iterations$] = useInputValueObservable(
    typeof effect.options?.iterations === 'undefined'
      ? effect.defaultOptions?.iterations || 1
      : effect.options.iterations,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    sigmaX$.pipe(combineLatestWith(sigmaY$, ksizeWidth$, ksizeHeight$, iterations$)),
    React.useCallback(
      ([sigmaX, sigmaY, ksizeWidth, ksizeHeight, iterations]) => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                sigmaX,
                sigmaY,
                ksizeWidth,
                ksizeHeight,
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
        helperText={t('GaussianBlurOptionsBorderTypeHelperText')}
        label={t('GaussianBlurOptionsBorderTypeLabel')}
        onPress={() => navigation.navigate('GaussianBlurOptionsBorderTypePicker', { index: params.index })}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 15,
          step: 2,
          value: _ksizeWidth,
          onSlidingComplete: onKsizeWidthChange,
        }}
        helperText={t('GaussianBlurOptionsKernelWidthHelperText')}
        label={t('GaussianBlurOptionsKernelWidthLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 15,
          step: 2,
          value: _ksizeHeight,
          onSlidingComplete: onKsizeHeightChange,
        }}
        helperText={t('GaussianBlurOptionsKernelHeightHelperText')}
        label={t('GaussianBlurOptionsKernelHeightLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 0,
          maximumValue: 6,
          step: 0.01,
          value: _sigmaX,
          onSlidingComplete: onSigmaXChange,
        }}
        helperText={t('GaussianBlurOptionsSigmaXHelperText')}
        label={t('GaussianBlurOptionsSigmaXLabel')}
        showValueLabel
        valueLabelFormat={value => value.toFixed(2)}
        valueLabelProps={{ style: tw`w-8 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 0,
          maximumValue: 6,
          step: 0.01,
          value: _sigmaY,
          onSlidingComplete: onSigmaYChange,
        }}
        helperText={t('GaussianBlurOptionsSigmaYHelperText')}
        label={t('GaussianBlurOptionsSigmaYLabel')}
        showValueLabel
        valueLabelFormat={value => value.toFixed(2)}
        valueLabelProps={{ style: tw`w-8 text-right` }}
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
        helperText={t('GaussianBlurOptionsIterationsHelperText')}
        label={t('GaussianBlurOptionsIterationsLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default React.memo(GaussianGaussianBlurOptionsScreen);
