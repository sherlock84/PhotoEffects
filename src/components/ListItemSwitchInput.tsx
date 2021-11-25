import React from 'react';
import { Switch, SwitchProps, TextProps, View } from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import { useTailwind } from '../hooks';

export interface ListItemSwitchInputProps extends ListItemProps {
  helperText?: string;
  inputProps?: Omit<SwitchProps, 'ref'>;
  label?: string;
  labelProps?: TextProps;
}

const ListItemSwitchInput: React.FC<ListItemSwitchInputProps> = ({
  bottomDivider,
  containerStyle,
  helperText,
  inputProps,
  label,
  labelProps,
  topDivider,
  ...props
}) => {
  const tw = useTailwind();

  return (
    <ListItem
      containerStyle={[
        containerStyle,
        tw.style(
          'items-start bg-transparent border-black/10 dark:border-white/10 p-5',
          bottomDivider && 'border-b',
          topDivider && 'border-t',
        ),
      ]}
      hasTVPreferredFocus
      tvParallaxProperties
      {...props}
    >
      <ListItem.Content style={tw`items-stretch`}>
        <View style={tw`flex-row items-center justify-between`}>
          {label && (
            <ListItem.Title {...labelProps} style={[labelProps?.style, tw`dark:text-white text-black`]}>
              {label}
            </ListItem.Title>
          )}
          <Switch {...inputProps} />
        </View>
        {helperText && (
          <ListItem.Subtitle style={tw`mt-4 text-black/80 dark:text-white/80`}>{helperText}</ListItem.Subtitle>
        )}
      </ListItem.Content>
    </ListItem>
  );
};

export default React.memo(ListItemSwitchInput);
