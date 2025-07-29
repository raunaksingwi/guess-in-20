import React from 'react';
import { Path, Line } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const SpeakerOffIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M11 5L6 9H2v6h4l5 4V5z"
        fill={color}
      />
      <Line
        x1="23"
        y1="9"
        x2="17"
        y2="15"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <Line
        x1="17"
        y1="9"
        x2="23"
        y2="15"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Icon>
  );
};

export default SpeakerOffIcon;