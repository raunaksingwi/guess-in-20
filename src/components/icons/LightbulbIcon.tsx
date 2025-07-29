import React from 'react';
import { Path } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const LightbulbIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M12 2a7 7 0 0 0-7 7c0 2.38 1.19 4.47 3 5.74V17a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-2.26c1.81-1.27 3-3.36 3-5.74a7 7 0 0 0-7-7z"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
      <Path
        d="M8.5 22h7M12 19v3"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default LightbulbIcon;