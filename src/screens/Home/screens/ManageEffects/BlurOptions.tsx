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

const BlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'BlurOptions'>>();
  const effect = usePhotoEffectAtIndexAs<'blur'>(params.index);

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [t, effect]);

  const [_anchorPointX, onAnchorPointXChange, anchorPointX$] = useInputValueObservable(
    typeof effect.options?.anchorPointX === 'undefined'
      ? effect.defaultOptions?.anchorPointX || -1
      : effect.options.anchorPointX,
  );
  const [_anchorPointY, onAnchorPointYChange, anchorPointY$] = useInputValueObservable(
    typeof effect.options?.anchorPointY === 'undefined'
      ? effect.defaultOptions?.anchorPointY || -1
      : effect.options.anchorPointY,
  );
  const [_ksizeWidth, onKsizeWidthChange, ksizeWidth$] = useInputValueObservable(
    typeof effect.options?.ksizeWidth === 'undefined'
      ? effect.defaultOptions?.ksizeWidth || 3
      : effect.options.ksizeWidth,
  );
  const [_ksizeHeight, onKsizeHeightChange, ksizeHeight$] = useInputValueObservable(
    typeof effect.options?.ksizeHeight === 'undefined'
      ? effect.defaultOptions?.ksizeHeight || 3
      : effect.options.ksizeHeight,
  );
  const [_interations, onIterationsChange, iterations$] = useInputValueObservable(
    typeof effect.options?.iterations === 'undefined'
      ? effect.defaultOptions?.iterations || 1
      : effect.options.iterations,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    anchorPointX$.pipe(combineLatestWith(anchorPointY$, ksizeWidth$, ksizeHeight$, iterations$)),
    React.useCallback(
      ([anchorPointX, anchorPointY, ksizeWidth, ksizeHeight, iterations]) => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                anchorPointX: isNaN(Number(anchorPointX)) ? undefined : Number(anchorPointX),
                anchorPointY: isNaN(Number(anchorPointY)) ? undefined : Number(anchorPointY),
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
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: -1,
          maximumValue: _ksizeWidth - 1,
          step: 1,
          value: _anchorPointX,
          onSlidingComplete: onAnchorPointXChange,
        }}
        helperText={t('BlurOptionsAnchorPointXHelperText')}
        label={t('BlurOptionsAnchorPointXLabel')}
        showValueLabel
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: -1,
          maximumValue: _ksizeHeight - 1,
          step: 1,
          value: _anchorPointY,
          onSlidingComplete: onAnchorPointYChange,
        }}
        helperText={t('BlurOptionsAnchorPointYHelperText')}
        label={t('BlurOptionsAnchorPointYLabel')}
        showValueLabel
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
        helperText={t('BlurOptionsBorderTypeHelperText')}
        label={t('BlurOptionsBorderTypeLabel')}
        onPress={() => navigation.navigate('BlurOptionsBorderTypePicker', { index: params.index })}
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
        helperText={t('BlurOptionsKernelWidthHelperText')}
        label={t('BlurOptionsKernelWidthLabel')}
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
        helperText={t('BlurOptionsKernelHeightHelperText')}
        label={t('BlurOptionsKernelHeightLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 10,
          step: 1,
          value: _interations,
          onSlidingComplete: onIterationsChange,
        }}
        helperText={t('BlurOptionsIterationsHelperText')}
        label={t('BlurOptionsIterationsLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default React.memo(BlurOptionsScreen);
