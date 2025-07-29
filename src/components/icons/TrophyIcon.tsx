import React from 'react';
import { Path } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const TrophyIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M6 9H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h1M18 9h2a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2h-1"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Path
        d="M7 3h10v7a5 5 0 0 1-5 5v0a5 5 0 0 1-5-5V3z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill={color}
      />
      <Path
        d="M12 15v4M8 21h8"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default TrophyIcon;