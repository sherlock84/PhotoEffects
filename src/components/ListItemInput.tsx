import React from 'react';
import { StyleSheet } from 'react-native';
import { InputProps, ListItem, ListItemProps } from 'react-native-elements';
import { useTailwind } from '../hooks';

export interface ListItemInputProps extends ListItemProps {
  hasMoreOptions?: boolean;
  helperText?: string;
  inputProps?: InputProps;
  label?: string;
}

const ListItemInput: React.FC<ListItemInputProps> = ({
  bottomDivider,
  containerStyle,
  hasMoreOptions,
  helperText,
  inputProps,
  label,
  topDivider,
  ...props
}) => {
  const tw = useTailwind();
  return (
    <ListItem
      activeOpacity={0.9}
      containerStyle={[
        containerStyle,
        tw.style(
          'flex-wrap bg-transparent border-black/10 dark:border-white/10 p-5',
          bottomDivider && 'border-b',
          topDivider && 'border-t',
        ),
      ]}
      hasTVPreferredFocus
      tvParallaxProperties
      underlayColor={tw.prefixMatch('dark') ? tw.color('bg-white/10') : tw.color('bg-black/10')}
      {...props}
    >
      <ListItem.Content>
        <ListItem.Title style={tw`dark:text-white/80 text-black/80`}>{label}</ListItem.Title>
      </ListItem.Content>
      <ListItem.Input {...inputProps} containerStyle={tw`h-[44px]`} inputStyle={tw`dark:text-white/80 text-black/80`} />
      {hasMoreOptions && (
        <ListItem.Chevron
          color={tw.prefixMatch('dark') ? tw.color('text-white/80') : tw.color('text-black/80')}
          name="chevron-forward"
          size={24}
          type="ionicon"
          tvParallaxProperties
        />
      )}
      {helperText && (
        <ListItem.Subtitle style={[tw`text-black/50 dark:text-white/50`, styles.fullRow]}>
          {helperText}
        </ListItem.Subtitle>
      )}
    </ListItem>
  );
};

export default React.memo(ListItemInput);

const styles = StyleSheet.create({
  fullRow: { flexBasis: '100%' },
});
