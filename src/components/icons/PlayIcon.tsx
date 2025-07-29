import React from 'react';
import { Path } from 'react-native-svg';
import Icon, { IconProps } from './Icon';

const PlayIcon: React.FC<IconProps> = ({ color = '#000', ...props }) => {
  return (
    <Icon {...props}>
      <Path
        d="M8 5v14l11-7z"
        fill={color}
      />
    </Icon>
  );
};

export default PlayIcon;