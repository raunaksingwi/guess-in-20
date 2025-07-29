import React from 'react';
import { View, ViewStyle } from 'react-native';
import Svg, { SvgProps } from 'react-native-svg';

export interface IconProps extends SvgProps {
  size?: number;
  color?: string;
  style?: ViewStyle;
}

const Icon: React.FC<IconProps> = ({ 
  size = 24, 
  color = 'currentColor',
  style,
  children,
  ...props 
}) => {
  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        {...props}
      >
        {children}
      </Svg>
    </View>
  );
};

export default Icon;