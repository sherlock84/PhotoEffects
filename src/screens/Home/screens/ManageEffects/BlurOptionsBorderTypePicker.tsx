import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { ScrollView } from 'react-native';
import BorderTypeInput from '../../../../components/BorderTypeInput';
import { useTailwind } from '../../../../hooks';
import { BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { selectEffects, updateEffect } from '../../../../store/PhotoEditor';

const BlurOptionsBorderTypePickerScreen: React.FC = () => {
  const tw = useTailwind();
  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'BlurOptions'>>();
  const navigation = useNavigation<ManageEffectsNavigations>();
  const dispatch = useAppDispatch();
  const effect = useAppSelector(selectEffects)[params.index] as PhotoEffect<'blur'>;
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
        disabledOptions={['BORDER_TRANSPARENT', 'BORDER_WRAP']}
      />
    </ScrollView>
  );
};

export default React.memo(BlurOptionsBorderTypePickerScreen);
