import { useNavigation } from '@react-navigation/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { Text, View } from 'react-native';
import { Button } from 'react-native-elements';
import { combineLatestWith } from 'rxjs';
import { useEventObservable, useStateObservable, useSubscriber, useTailwind } from '../../../hooks';

const PhotoListScreen: React.FC = () => {
  const { t } = useTranslation();
  const tw = useTailwind();
  useHeaderRight();

  return (
    <View style={tw`flex-1`}>
      <Text style={tw`m-auto text-gray-700 dark:text-gray-300`}>{t('EmptyList')}</Text>
    </View>
  );
};

export default React.memo(PhotoListScreen);

function useHeaderRight() {
  const tw = useTailwind();
  const { t } = useTranslation();
  const navigation$ = useStateObservable(useNavigation<HomeNavigations>());
  const [onTakePhoto$, emitTakePhoto] = useEventObservable();
  const [onSelectPhoto$, emitSelecetPhoto] = useEventObservable();

  useSubscriber(
    onTakePhoto$.pipe(combineLatestWith(navigation$)),
    React.useCallback(([, navigation]) => {
      navigation?.navigate('EditPhotoFromCamera');
    }, []),
  );

  useSubscriber(
    onSelectPhoto$.pipe(combineLatestWith(navigation$)),
    React.useCallback(([, navigation]) => {
      navigation?.navigate('EditPhotoFromLibrary');
    }, []),
  );

  useSubscriber(
    navigation$,
    React.useCallback(
      navigation => {
        navigation?.setOptions({
          headerRight: ({ tintColor }) => (
            <>
              <Button
                buttonStyle={tw`ml-1 p-0 rounded-none`}
                icon={{ color: color(tintColor), name: 'camera-outline', size: 24, type: 'ionicon' }}
                onPress={emitTakePhoto}
                title={t('TakePhoto')}
                titleStyle={tw.style('portrait:hidden text-sm', { [`text-[${color(tintColor)}]`]: !!tintColor })}
                type="clear"
              />
              <Button
                buttonStyle={tw`ml-1 p-0 rounded-none`}
                icon={{ color: color(tintColor), name: 'images-outline', size: 24, type: 'ionicon' }}
                onPress={emitSelecetPhoto}
                title={t('SelectPhoto')}
                titleStyle={tw.style('portrait:hidden text-sm', { [`text-[${color(tintColor)}]`]: !!tintColor })}
                type="clear"
              />
            </>
          ),
        });
      },
      [emitSelecetPhoto, emitTakePhoto, t, tw],
    ),
  );
}

function color(tintColor?: string) {
  return tintColor?.replace(/\s/g, '');
}
