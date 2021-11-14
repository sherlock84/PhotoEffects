import { useNavigation } from '@react-navigation/core';
import React from 'react';
import PhotoEffectList from '../../../../components/PhotoEffectList';
import { useTailwind } from '../../../../hooks';
import { useAppDispatch, useAppSelector } from '../../../../store';
import { addEffect, removeEffect, selectEffects, updateEffect } from '../../../../store/PhotoEditor';

const MainScreen: React.FC = () => {
  const tw = useTailwind();

  const navigation = useNavigation<ManageEffectsNavigations>();
  const handleItemOpen = React.useCallback(
    (effect: PhotoEffect, index: number) => {
      if (effect.optionsScreenRoute) {
        navigation.navigate(effect.optionsScreenRoute, { effect, index });
      }
    },
    [navigation],
  );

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
    <PhotoEffectList
      onItemAdded={dispatchAddEffect}
      onItemChange={dispatchUpdateEffect}
      onItemOpen={handleItemOpen}
      onItemRemoved={dispatchRemoveEffect}
      style={tw.style('px-5 bg-transparent')}
      value={effects}
    />
  );
};

export default React.memo(MainScreen);
