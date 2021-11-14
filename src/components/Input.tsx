import React from 'react';
import { TextInput, TextInputProps } from 'react-native';
import { ListItem } from 'react-native-elements';
import { useTailwind } from '../hooks';

export interface InputProps extends TextInputProps {
  helperText?: string;
  label?: string;
}

const Input: React.FC<InputProps> = ({ helperText, label, style, ...props }) => {
  const tw = useTailwind();
  return (
    <ListItem
      containerStyle={tw`items-start bg-transparent border-b border-black/10 dark:border-white/10 p-5`}
      hasTVPreferredFocus
      tvParallaxProperties
    >
      <ListItem.Content>
        {label && (
          <TextInput
            defaultValue={label}
            editable={false}
            style={tw`dark:text-white/80 light:text-black/80 text-base h-[30px]`}
          />
        )}
        {helperText && (
          <ListItem.Subtitle style={tw`mt-4 text-black/50 dark:text-white/50`}>{helperText}</ListItem.Subtitle>
        )}
        <TextInput
          clearTextOnFocus={false}
          style={[
            style,
            tw`absolute top-0 right-0 dark:text-white/80 light:text-black/80 flex-1 ml-5 text-base text-right h-[30px]`,
          ]}
          {...props}
        />
      </ListItem.Content>
    </ListItem>
  );
};

export default React.memo(Input);
