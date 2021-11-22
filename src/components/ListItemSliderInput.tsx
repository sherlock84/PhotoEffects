import Slider, { SliderProps } from '@react-native-community/slider';
import React from 'react';
import { Text, TextProps, View } from 'react-native';
import { ListItem, ListItemProps } from 'react-native-elements';
import { useTailwind } from '../hooks';

export interface ListItemSliderInputProps extends ListItemProps {
  helperText?: string;
  inputProps?: Omit<SliderProps, 'ref'>;
  label?: string;
  labelProps?: TextProps;
  showValueLabel?: boolean;
  valueLabelFormat?: (value: number) => string;
  valueLabelProps?: TextProps;
}

const ListItemInput: React.FC<ListItemSliderInputProps> = ({
  bottomDivider,
  containerStyle,
  helperText,
  inputProps,
  label,
  labelProps,
  showValueLabel,
  topDivider,
  valueLabelFormat = (value: number) => String(value),
  valueLabelProps,
  ...props
}) => {
  const tw = useTailwind();
  const [value, setValue] = React.useState(inputProps?.value);
  const handleValueChange = React.useCallback(
    (val: number) => {
      setValue(val);
      inputProps?.onValueChange?.(val);
    },
    [inputProps],
  );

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
            <ListItem.Title {...labelProps} style={[labelProps?.style, tw`dark:text-white/80 light:text-black/80`]}>
              {label}
            </ListItem.Title>
          )}
          <View style={tw`flex-row w-1/2 items-center`}>
            <Slider
              style={[inputProps?.style, tw`flex-1`]}
              step={1}
              {...inputProps}
              onValueChange={handleValueChange}
            />
            {showValueLabel && (
              <Text {...valueLabelProps} style={[valueLabelProps?.style, tw`ml-2 dark:text-white/80 text-black/80`]}>
                {(typeof value !== 'undefined' && valueLabelFormat(value)) || null}
              </Text>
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
