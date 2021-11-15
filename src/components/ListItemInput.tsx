import React from 'react';
import { View } from 'react-native';
import { Input, InputProps, ListItem, ListItemProps } from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTailwind } from '../hooks';

export interface ListItemInputProps extends ListItemProps {
  hasMoreOptions?: boolean;
  helperText?: string;
  inputProps?: InputProps;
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
      <ListItem.Content style={tw`items-stretch`}>
        <View style={tw`flex-row items-center justify-between`}>
          {label && <ListItem.Title style={tw`dark:text-white/80 text-black/80 items-center`}>{label}</ListItem.Title>}
          <View style={tw`flex-row items-center w-1/2`}>
            <Input
              clearTextOnFocus={false}
              inputContainerStyle={tw`border-b-0 dark:text-white/80 text-black/80`}
              containerStyle={tw`flex-1`}
              inputStyle={[inputProps?.inputStyle, tw`flex-1`]}
              renderErrorMessage={false}
              textAlign="right"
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
        </View>
        {helperText && (
          <ListItem.Subtitle style={tw`mt-4 text-black/50 dark:text-white/50`}>{helperText}</ListItem.Subtitle>
        )}
      </ListItem.Content>
    </ListItem>
  );
};

export default React.memo(ListItemInput);
