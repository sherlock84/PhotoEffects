import { useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { View } from 'react-native';
import { Button } from 'react-native-elements';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PhotoEffectList from '../../../../components/PhotoEffectList';
import { useTailwind } from '../../../../hooks';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { addEffect, removeEffect, selectEffects, updateEffect } from '../../../../store/PhotoEditor';

const MainScreen: React.FC = () => {
  const { t } = useTranslation();
  const { bottom: safeAreaBottom = 0, left: safeAreaLeft = 0, right: safeAreaRight = 0 } = useSafeAreaInsets();
  const tw = useTailwind();

  const navigation = useNavigation<ManageEffectsNavigations>();
  const handleItemOpen = React.useCallback(
    (effect: PhotoEffect, index: number) => {
      if (effect.configurable) {
        navigation.navigate('Options', { effect, index });
      }
    },
    [navigation],
  );

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => <Button onPress={() => navigation.goBack()} title={t('Done')} type="clear" />,
    });
  }, [navigation, t]);

  const effects = useAppSelector(selectEffects);
  const dispatch = useAppDispatch();
  const dispatchAddEffect = React.useCallback((effect: PhotoEffect) => dispatch(addEffect({ effect })), [dispatch]);
  const dispatchUpdateEffect = React.useCallback(
    (effect: Partial<PhotoEffect>, index: number) => dispatch(updateEffect({ effect, index })),
    [dispatch],
  );
  const dispatchRemoveEffect = React.useCallback(
    (effect: PhotoEffect, index: number) => dispatch(removeEffect({ effect, index })),
    [dispatch],
  );

  return (
    <View style={tw.style('flex-1', `pb-[${safeAreaBottom}] pl-[${safeAreaLeft}] pr-[${safeAreaRight}]`)}>
      <PhotoEffectList
        onItemAdded={dispatchAddEffect}
        onItemChange={dispatchUpdateEffect}
        onItemOpen={handleItemOpen}
        onItemRemoved={dispatchRemoveEffect}
        style={tw.style('px-5 bg-transparent')}
        value={effects}
      />
    </View>
  );
};

export default React.memo(MainScreen);
