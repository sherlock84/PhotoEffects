import React from 'react';
import { useTranslation } from 'react-i18next';
import { ScrollView } from 'react-native';
import { Text } from 'react-native-elements';
import Input from '../../../../components/Input';
import { useTailwind } from '../../../../hooks';

const BlurOptionsScreen: React.FC = () => {
  const { t } = useTranslation();
  const tw = useTailwind();
  return (
    <ScrollView style={tw`flex-1 bg-transparent`}>
      <Text style={tw`text-base text-black/50 dark:text-white/50 px-5 pt-5`}>{t('BlurOptionsHelperText')}</Text>
      <Input
        helperText={t('BlurOptionsAnchorPointXHelperText')}
        label={t('BlurOptionsAnchorPointXLabel')}
        defaultValue="-1"
        keyboardType="numeric"
      />
      <Input
        helperText={t('BlurOptionsAnchorPointYHelperText')}
        label={t('BlurOptionsAnchorPointYLabel')}
        defaultValue="-1"
        keyboardType="numeric"
      />
      <Input
        helperText={t('BlurOptionsBorderTypeHelperText')}
        label={t('BlurOptionsBorderTypeLabel')}
        defaultValue="Default"
      />
      <Input
        helperText={t('BlurOptionsKernelWidthHelperText')}
        label={t('BlurOptionsKernelWidthLabel')}
        defaultValue="3"
        keyboardType="numeric"
      />
      <Input
        helperText={t('BlurOptionsKernelHeightHelperText')}
        label={t('BlurOptionsKernelHeightLabel')}
        defaultValue="3"
        keyboardType="numeric"
      />
      <Input
        helperText={t('BlurOptionsNumberOfPassesHelperText')}
        label={t('BlurOptionsNumberOfPassesLabel')}
        defaultValue="1"
        keyboardType="numeric"
      />
    </ScrollView>
  );
};

export default BlurOptionsScreen;
