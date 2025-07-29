import React from 'react';
import { Path, Circle } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const CheckCircleIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth="2"
        fill="none"
      />
      <Path
        d="M9 12l2 2 4-4"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default CheckCircleIcon;