import React from 'react';
import { Path } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const SpeakerIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M11 5L6 9H2v6h4l5 4V5z"
        fill={color}
      />
      <Path
        d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default SpeakerIcon;