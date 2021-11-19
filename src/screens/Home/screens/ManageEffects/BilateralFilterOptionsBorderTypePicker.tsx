import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import React from 'react';
import { ScrollView } from 'react-native';
import BorderTypeInput from '../../../../components/BorderTypeInput';
import { useTailwind } from '../../../../hooks';
import { BorderTypes } from '../../../../native/OCVImage';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { selectEffects, updateEffect } from '../../../../store/PhotoEditor';

const BilateralFilterOptionsBorderTypePickerScreen: React.FC = () => {
  const tw = useTailwind();
  const { params } = useRoute<RouteProp<ManageEffectsRoutes, 'BilateralFilterOptions'>>();
  const navigation = useNavigation<ManageEffectsNavigations>();
  const dispatch = useAppDispatch();
  const effect = useAppSelector(selectEffects)[params.index] as PhotoEffect<'bilateralFilter'>;
  return (
    <ScrollView style={tw`flex-1 bg-transparent`}>
      <BorderTypeInput
        onChange={value => {
          dispatch(
            updateEffect({
              effect: { options: { ...(effect.options || {}), borderType: value } },
              index: params.index,
            }),
          );
          navigation.goBack();
        }}
        value={effect.options?.borderType || BorderTypes.BORDER_DEFAULT}
      />
    </ScrollView>
  );
};

export default React.memo(BilateralFilterOptionsBorderTypePickerScreen);
