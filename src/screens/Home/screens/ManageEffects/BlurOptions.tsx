import React from 'react';
import { useTranslation } from 'react-i18next';
import { Linking, Platform, PlatformColor, ScrollView, View } from 'react-native';
import { Text } from 'react-native-elements';
import Input from '../../../../components/Input';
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
      <Input
        defaultValue="-1"
        helperText={t('BlurOptionsAnchorPointXHelperText')}
        keyboardType="numbers-and-punctuation"
        label={t('BlurOptionsAnchorPointXLabel')}
      />
      <Input
        defaultValue="-1"
        helperText={t('BlurOptionsAnchorPointYHelperText')}
        keyboardType="numbers-and-punctuation"
        label={t('BlurOptionsAnchorPointYLabel')}
      />
      <Input
        defaultValue="Default"
        editable={false}
        hasMoreOptions
        helperText={t('BlurOptionsBorderTypeHelperText')}
        label={t('BlurOptionsBorderTypeLabel')}
      />
      <Input
        defaultValue="3"
        helperText={t('BlurOptionsKernelWidthHelperText')}
        keyboardType="numeric"
        label={t('BlurOptionsKernelWidthLabel')}
      />
      <Input
        defaultValue="3"
        helperText={t('BlurOptionsKernelHeightHelperText')}
        keyboardType="numeric"
        label={t('BlurOptionsKernelHeightLabel')}
      />
      <Input
        defaultValue="1"
        helperText={t('BlurOptionsNumberOfPassesHelperText')}
        keyboardType="numeric"
        label={t('BlurOptionsNumberOfPassesLabel')}
      />
    </ScrollView>
  );
};

export default BlurOptionsScreen;
