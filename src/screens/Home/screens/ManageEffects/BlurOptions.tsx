import { RouteProp, useNavigation, useRoute } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import { combineLatestWith } from 'rxjs';
import ListItemInput from '../../../../components/ListItemInput';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch } from '../../../../store';
import { updateEffect } from '../../../../store/PhotoEditor';

// prettier-ignore
const documentationLink = 'https://docs.opencv.org/3.4/d4/d86/group__imgproc__filter.html#ga8c45db9afe636703801b0b2e440fce37';

const BlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const openDocumentationLink = React.useCallback(async () => {
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, []);

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'BlurOptions'>>();
  const [_anchorPointX, onAnchorPointXChange, anchorPointX$] = useInputValueObservable(
    typeof params.effect.options?.anchorPointX === 'undefined'
      ? params.effect.defaultOptions?.anchorPointX || -1
      : params.effect.options.anchorPointX,
  );
  const [_anchorPointY, onAnchorPointYChange, anchorPointY$] = useInputValueObservable(
    typeof params.effect.options?.anchorPointY === 'undefined'
      ? params.effect.defaultOptions?.anchorPointY || -1
      : params.effect.options.anchorPointY,
  );
  const [_kernelWidth, onKernelWidthChange, kernelWidth$] = useInputValueObservable(
    typeof params.effect.options?.kernelSizeWidth === 'undefined'
      ? params.effect.defaultOptions?.kernelSizeWidth || 3
      : params.effect.options.kernelSizeWidth,
  );
  const [_kernelHeight, onKernelHeightChange, kernelHeight$] = useInputValueObservable(
    typeof params.effect.options?.kernelSizeHeight === 'undefined'
      ? params.effect.defaultOptions?.kernelSizeHeight || 3
      : params.effect.options.kernelSizeHeight,
  );
  const [_numberOfPasses, onNumberOfPassesChange, numberOfPasses$] = useInputValueObservable(
    typeof params.effect.options?.numberOfPasses === 'undefined'
      ? params.effect.defaultOptions?.numberOfPasses || 1
      : params.effect.options.numberOfPasses,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    anchorPointX$.pipe(combineLatestWith(anchorPointY$, kernelWidth$, kernelHeight$, numberOfPasses$)),
    React.useCallback(
      ([anchorPointX, anchorPointY, kernelSizeWidth, kernelSizeHeight, numberOfPasses]) => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                anchorPointX: isNaN(Number(anchorPointX)) ? undefined : Number(anchorPointX),
                anchorPointY: isNaN(Number(anchorPointY)) ? undefined : Number(anchorPointY),
                kernelSizeWidth,
                kernelSizeHeight,
                numberOfPasses,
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
          {t('BlurOptionsHelperText')}
          <Text onPress={openDocumentationLink} style={[{ color: linkColor }, tw`text-base`]}>
            {t('OpenCVDocumentation')}
          </Text>
          .
        </Text>
      </View>
      <ListItemSliderInput
        inputProps={{
          minimumValue: -1 * _kernelWidth,
          maximumValue: _kernelWidth,
          step: 1,
          value: _anchorPointX,
          onValueChange: onAnchorPointXChange,
        }}
        helperText={t('BlurOptionsAnchorPointXHelperText')}
        label={t('BlurOptionsAnchorPointXLabel')}
        showValueLabel
      />
      <ListItemSliderInput
        inputProps={{
          minimumValue: -1 * _kernelHeight,
          maximumValue: _kernelHeight,
          step: 1,
          value: _anchorPointY,
          onValueChange: onAnchorPointYChange,
        }}
        helperText={t('BlurOptionsAnchorPointYHelperText')}
        label={t('BlurOptionsAnchorPointYLabel')}
        showValueLabel
      />
      <ListItemInput
        inputProps={{
          defaultValue: t(
            BorderTypeNames[params.effect.options?.borderType || params.effect.defaultOptions?.borderType || 4],
          ),
          editable: false,
          pointerEvents: 'none',
        }}
        hasMoreOptions
        helperText={t('BlurOptionsBorderTypeHelperText')}
        label={t('BlurOptionsBorderTypeLabel')}
        onPress={() =>
          navigation.navigate('BlurOptionsBorderTypePicker', { effect: params.effect, index: params.index })
        }
      />
      <ListItemSliderInput
        inputProps={{
          minimumValue: 1,
          maximumValue: 15,
          step: 2,
          value: _kernelWidth,
          onValueChange: onKernelWidthChange,
        }}
        helperText={t('BlurOptionsKernelWidthHelperText')}
        label={t('BlurOptionsKernelWidthLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        inputProps={{
          minimumValue: 1,
          maximumValue: 15,
          step: 2,
          value: _kernelHeight,
          onValueChange: onKernelHeightChange,
        }}
        helperText={t('BlurOptionsKernelHeightHelperText')}
        label={t('BlurOptionsKernelHeightLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        inputProps={{
          minimumValue: 1,
          maximumValue: 10,
          step: 1,
          value: _numberOfPasses,
          onValueChange: onNumberOfPassesChange,
        }}
        helperText={t('BlurOptionsNumberOfPassesHelperText')}
        label={t('BlurOptionsNumberOfPassesLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default BlurOptionsScreen;

const BorderTypeNames: Record<number, keyof typeof BorderTypes> = {
  0: 'BORDER_CONSTANT',
  1: 'BORDER_REPLICATE',
  2: 'BORDER_REFLECT',
  3: 'BORDER_WRAP',
  4: 'BORDER_DEFAULT',
  5: 'BORDER_TRANSPARENT',
  16: 'BORDER_ISOLATED',
};
