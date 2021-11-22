import { RouteProp, useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import { combineLatestWith } from 'rxjs';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { useAppDispatch } from '../../../../store';
import { updateEffect, usePhotoEffectAtIndexAs } from '../../../../store/PhotoEditor';

const MedianBlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'MedianBlurOptions'>>();
  const effect = usePhotoEffectAtIndexAs<'medianBlur'>(params.index);

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [t, effect]);

  const [_ksize, onKsizeChange, ksize$] = useInputValueObservable(
    typeof effect.options?.ksize === 'undefined' ? effect.defaultOptions?.ksize || 3 : effect.options.ksize,
  );
  const [_iterations, onIterationsChange, iterations$] = useInputValueObservable(
    typeof effect.options?.iterations === 'undefined'
      ? effect.defaultOptions?.iterations || 1
      : effect.options.iterations,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    ksize$.pipe(combineLatestWith(iterations$)),
    React.useCallback(
      ([ksize, iterations]) => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                ksize,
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
          minimumValue: 3,
          maximumValue: 25,
          step: 2,
          value: _ksize,
          onSlidingComplete: onKsizeChange,
        }}
        helperText={t('MedianBlurOptionsKsizeHelperText')}
        label={t('MedianBlurOptionsKsizeLabel')}
        showValueLabel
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
        helperText={t('MedianBlurOptionsIterationsHelperText')}
        label={t('MedianBlurOptionsIterationsLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default React.memo(MedianBlurOptionsScreen);
