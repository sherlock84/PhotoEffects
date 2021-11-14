import React from 'react';
import { TextInput, TextInputProps, View } from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTailwind } from '../hooks';

export interface ListItemInputProps extends ListItemProps {
  hasMoreOptions?: boolean;
  helperText?: string;
  inputProps?: TextInputProps;
  label?: string;
}

const ListItemInput: React.FC<ListItemInputProps> = ({
  containerStyle,
  hasMoreOptions,
  helperText,
  inputProps,
  label,
  ...props
}) => {
  const tw = useTailwind();
  return (
    <ListItem
      activeOpacity={0.9}
      containerStyle={[
        containerStyle,
        tw`items-start bg-transparent border-b border-black/10 dark:border-white/10 p-5`,
      ]}
      hasTVPreferredFocus
      tvParallaxProperties
      underlayColor={tw.prefixMatch('dark') ? tw.color('bg-white/10') : tw.color('bg-black/10')}
      {...props}
    >
      <ListItem.Content>
        <View style={tw`flex-row items-baseline`}>
          {label && (
            <TextInput
              defaultValue={label}
              editable={false}
              style={tw`dark:text-white/80 light:text-black/80 text-base h-[30px]`}
            />
          )}
          <TextInput
            clearTextOnFocus={false}
            style={[
              inputProps?.style,
              tw`flex-1 dark:text-white/80 light:text-black/80 flex-1 ml-5 text-base text-right h-[30px]`,
            ]}
            {...inputProps}
          />
          {hasMoreOptions && (
            <Icon
              name="chevron-forward"
              size={20}
              color={tw.prefixMatch('dark') ? tw.color('text-white/80') : tw.color('text-black/80')}
              style={tw`ml-2`}
            />
          )}
        </View>
        {helperText && (
          <ListItem.Subtitle style={tw`mt-4 text-black/50 dark:text-white/50`}>{helperText}</ListItem.Subtitle>
        )}
      </ListItem.Content>
    </ListItem>
  );
};

export default React.memo(ListItemInput);
