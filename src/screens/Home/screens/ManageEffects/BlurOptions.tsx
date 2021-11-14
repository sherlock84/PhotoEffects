import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import ListItemInput from '../../../../components/ListItemInput';
import ListItemSliderInput from '../../../../components/ListItemSliderInput';
import { useTailwind } from '../../../../hooks';

// prettier-ignore
const documentationLink = 'https://docs.opencv.org/3.4/d4/d86/group__imgproc__filter.html#ga8c45db9afe636703801b0b2e440fce37';

const BlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation();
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
      <ListItemInput
        inputProps={{ defaultValue: '-1', keyboardType: 'numbers-and-punctuation' }}
        helperText={t('BlurOptionsAnchorPointXHelperText')}
        label={t('BlurOptionsAnchorPointXLabel')}
      />
      <ListItemInput
        inputProps={{ defaultValue: '-1', keyboardType: 'numbers-and-punctuation' }}
        helperText={t('BlurOptionsAnchorPointYHelperText')}
        label={t('BlurOptionsAnchorPointYLabel')}
      />
      <ListItemInput
        inputProps={{ defaultValue: 'Default', editable: false }}
        hasMoreOptions
        helperText={t('BlurOptionsBorderTypeHelperText')}
        label={t('BlurOptionsBorderTypeLabel')}
        onPress={() => undefined}
      />
      <ListItemSliderInput
        inputProps={{ value: 3, minimumValue: 3, maximumValue: 9, step: 2 }}
        helperText={t('BlurOptionsKernelWidthHelperText')}
        label={t('BlurOptionsKernelWidthLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        inputProps={{ value: 3, minimumValue: 3, maximumValue: 9, step: 2 }}
        helperText={t('BlurOptionsKernelHeightHelperText')}
        label={t('BlurOptionsKernelHeightLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
      <ListItemSliderInput
        inputProps={{ value: 1, minimumValue: 1, maximumValue: 10 }}
        helperText={t('BlurOptionsNumberOfPassesHelperText')}
        label={t('BlurOptionsNumberOfPassesLabel')}
        showValueLabel
        valueLabelProps={{ style: tw`w-5 text-right` }}
      />
    </ScrollView>
  );
};

export default BlurOptionsScreen;
