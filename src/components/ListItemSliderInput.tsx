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
  valueLabelProps?: TextProps;
}

const ListItemInput: React.FC<ListItemSliderInputProps> = ({
  containerStyle,
  helperText,
  inputProps,
  label,
  labelProps,
  showValueLabel,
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
        tw`items-start bg-transparent border-b border-black/10 dark:border-white/10 p-5`,
      ]}
      hasTVPreferredFocus
      tvParallaxProperties
      {...props}
    >
      <View style={tw`flex-1`}>
        <View style={tw`flex-row items-center justify-between`}>
          {label && (
            <Text {...labelProps} style={[labelProps?.style, tw`dark:text-white/80 light:text-black/80 text-base`]}>
              {label}
            </Text>
          )}
          <View style={tw`flex-row w-1/2 items-center`}>
            <Slider
              style={[inputProps?.style, tw`flex-1 mr-2`]}
              step={1}
              {...inputProps}
              onValueChange={handleValueChange}
            />
            {showValueLabel && (
              <Text
                {...valueLabelProps}
                style={[valueLabelProps?.style, tw`dark:text-white/80 text-black/80 text-base`]}
              >
                {value}
              </Text>
            )}
          </View>
        </View>
        {helperText && (
          <ListItem.Subtitle style={tw`mt-4 text-black/50 dark:text-white/50`}>{helperText}</ListItem.Subtitle>
        )}
      </View>
    </ListItem>
  );
};

export default React.memo(ListItemInput);
