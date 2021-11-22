import { useTheme } from '@react-navigation/native';
import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTailwind } from '../hooks';

export interface ListItemCheckBoxItem<Value> {
  helperText?: string;
  label?: string;
  value: Value;
}

export interface ListItemCheckBoxesInputProps<Value = any> extends ListItemProps {
  helperText?: string;
  items?: Array<ListItemCheckBoxItem<Value>>;
  label?: string;
  value?: Value;
  onValueChange?: (value: Value) => void;
}

const ListItemCheckBoxesInput: React.FC<ListItemCheckBoxesInputProps> = ({
  bottomDivider,
  containerStyle,
  helperText,
  items = [],
  label,
  topDivider,
  value,
  onValueChange,
  ...props
}) => {
  const tw = useTailwind();
  const theme = useTheme();
  return (
    <ListItem
      activeOpacity={0.9}
      containerStyle={[
        containerStyle,
        tw.style(
          'flex-col items-stretch bg-transparent border-black/10 dark:border-white/10 p-5',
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
      {helperText && (
        <ListItem.Subtitle style={[tw`mt-5 text-black/50 dark:text-white/50`, styles.fullRow]}>
          {helperText}
        </ListItem.Subtitle>
      )}
      {items.map(({ helperText: itemHelperText, label: itemLabel, value: itemValue }) => (
        <TouchableOpacity activeOpacity={0.8} onPress={() => onValueChange?.(itemValue)} key={itemValue}>
          <View style={[tw`mt-5 flex-1 items-stretch`, styles.fullRow]}>
            <View style={tw`flex-row items-center justify-between`}>
              <Text style={tw`text-sm dark:text-white/80 text-black/80`}>{itemLabel || itemValue}</Text>
              <Icon
                name={itemValue === value ? 'checkmark-circle-outline' : 'ellipse-outline'}
                color={theme.colors.primary}
                size={24}
              />
            </View>
            {itemHelperText && <Text style={tw`text-xs dark:text-white/50 text-black/50`}>{itemHelperText}</Text>}
          </View>
        </TouchableOpacity>
      ))}
    </ListItem>
  );
};

export default React.memo(ListItemCheckBoxesInput);

const styles = StyleSheet.create({
  fullRow: { flexBasis: '100%' },
});
