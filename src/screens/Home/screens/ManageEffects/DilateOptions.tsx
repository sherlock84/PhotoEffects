import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import { combineLatestWith } from 'rxjs';
import ListItemInput from '../../../../components/ListItemInput';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { BorderTypeNames, BorderTypes, MorphShapeNames, MorphShapes } from '../../../../native/OCVImage';
import { useAppDispatch } from '../../../../store';
import { updateEffect, usePhotoEffectAtIndexAs } from '../../../../store/PhotoEditor';

const DilateOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'DilateOptions'>>();
  const effect = usePhotoEffectAtIndexAs<'dilate'>(params.index);

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [t, effect]);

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
                ksizeWidth,
                ksizeHeight,
                anchorPointX: isNaN(Number(anchorPointX)) ? undefined : Number(anchorPointX),
                anchorPointY: isNaN(Number(anchorPointY)) ? undefined : Number(anchorPointY),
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
        <Text style={tw`text-base text-black dark:text-white`}>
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
            MorphShapeNames[effect.options?.kshape || effect.defaultOptions?.kshape || MorphShapes.MORPH_RECT],
          ),
          editable: false,
          pointerEvents: 'none',
        }}
        hasMoreOptions
        helperText={t('DilateOptionsKshapeHelperText')}
        label={t('DilateOptionsKshapeLabel')}
        onPress={() => navigation.navigate('DilateOptionsBorderTypePicker', { index: params.index })}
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
        helperText={t('DilateOptionsKsizeWidthHelperText')}
        label={t('DilateOptionsKsizeWidthLabel')}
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
        helperText={t('DilateOptionsKsizeHeightHelperText')}
        label={t('DilateOptionsKsizeHeightLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: -1,
          maximumValue: _ksizeWidth - 1,
          step: 1,
          value: _anchorPointX,
          onSlidingComplete: onAnchorPointXChange,
        }}
        helperText={t('DilateOptionsAnchorPointXHelperText')}
        label={t('DilateOptionsAnchorPointXLabel')}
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
        helperText={t('DilateOptionsAnchorPointYHelperText')}
        label={t('DilateOptionsAnchorPointYLabel')}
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
        helperText={t('DilateOptionsBorderTypeHelperText')}
        label={t('DilateOptionsBorderTypeLabel')}
        onPress={() => navigation.navigate('DilateOptionsBorderTypePicker', { index: params.index })}
      />
      <ListItemSliderInput
        bottomDivider
        inputProps={{
          minimumValue: 1,
          maximumValue: 200,
          step: 1,
          value: _interations,
          onSlidingComplete: onIterationsChange,
        }}
        helperText={t('DilateOptionsIterationsHelperText')}
        label={t('DilateOptionsIterationsLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-8 text-right` }}
      />
    </ScrollView>
  );
};

export default React.memo(DilateOptionsScreen);
