import React from 'react';
import { Path } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const ChevronRightIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M9 18l6-6-6-6"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default ChevronRightIcon;