import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { ScrollView } from 'react-native';
import BorderTypeInput from '../../../../components/BorderTypeInput';
import { useTailwind } from '../../../../hooks';
import { BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch } from '../../../../store';
import { updateEffect, usePhotoEffectAtIndexAs } from '../../../../store/PhotoEditor';

const GaussianBlurOptionsBorderTypePickerScreen: React.FC = () => {
  const tw = useTailwind();
  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'GaussianBlurOptions'>>();
  const navigation = useNavigation<ManageEffectsNavigations>();
  const dispatch = useAppDispatch();
  const effect = usePhotoEffectAtIndexAs<'GaussianBlur'>(params.index);
  return (
    <ScrollView style={tw`flex-1 bg-transparent`}>
      <BorderTypeInput
        onChange={value => {
          dispatch(
            updateEffect({ effect: { options: { ...effect.options, borderType: value } }, index: params.index }),
          );
          navigation.goBack();
        }}
        value={effect.options?.borderType || BorderTypes.BORDER_DEFAULT}
        disabledOptions={['BORDER_WRAP']}
      />
    </ScrollView>
  );
};

export default React.memo(GaussianBlurOptionsBorderTypePickerScreen);
