import { RouteProp, useRoute } from '@react-navigation/native';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import ListItemCheckBoxesInput from '../../../../components/ListItemCheckBoxesInput';
import { useInputValueObservable, useSubscriber, useTailwind } from '../../../../hooks';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { selectEffects, updateEffect } from '../../../../store/PhotoEditor';

const FlipOptionsScreen: React.FC = () => {
  const { t } = useTranslation('effects');
  const tw = useTailwind();
  const linkColor = Platform.select({
    ios: PlatformColor('linkColor'),
  });

  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'FlipOptions'>>();
  const effect = useAppSelector(selectEffects)[params.index] as PhotoEffect<'flip'>;

  const openDocumentationLink = React.useCallback(async () => {
    const documentationLink = t(`${effect.name}_DocumentationLink`);
    const isSupported = await Linking.canOpenURL(documentationLink);
    if (isSupported) {
      await Linking.openURL(documentationLink);
    }
  }, [t, effect]);

  const [_flipCode, onFlipCodeChange, flipCode$] = useInputValueObservable(
    typeof effect.options?.flipCode === 'undefined' ? effect.defaultOptions?.flipCode || -1 : effect.options.flipCode,
  );

  const dispatch = useAppDispatch();
  useSubscriber(
    flipCode$,
    React.useCallback(
      flipCode => {
        dispatch(
          updateEffect({
            effect: {
              options: {
                flipCode,
                valuePreviewAsText:
                  flipCode === 1
                    ? t('FlipOptionsFlipCodePositiveOne')
                    : flipCode === 0
                    ? t('FlipOptionsFlipCodeZero')
                    : t('FlipOptionsFlipCodeNegativeOne'),
              },
            },
            index: params.index,
          }),
        );
      },
      [dispatch, params.index, t],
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
      <ListItemCheckBoxesInput
        helperText={t('FlipOptionsFlipCodeHelperText')}
        items={[
          {
            helperText: t('FlipOptionsFlipCodeNegativeOneHelperText'),
            label: t('FlipOptionsFlipCodeNegativeOne'),
            value: -1,
          },
          { helperText: t('FlipOptionsFlipCodeZeroHelperText'), label: t('FlipOptionsFlipCodeZero'), value: 0 },
          {
            helperText: t('FlipOptionsFlipCodePositiveOneHelperText'),
            label: t('FlipOptionsFlipCodePositiveOne'),
            value: 1,
          },
        ]}
        label={t('FlipOptionsFlipCodeLabel')}
        value={_flipCode}
        onValueChange={onFlipCodeChange}
      />
    </ScrollView>
  );
};

export default React.memo(FlipOptionsScreen);
