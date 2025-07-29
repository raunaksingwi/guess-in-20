import React from 'react';
import { Path, Circle } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const QuestionMarkIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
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
        d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Circle
        cx="12"
        cy="17"
        r="0.5"
        fill={color}
      />
    </Icon>
  );
};

export default QuestionMarkIcon;