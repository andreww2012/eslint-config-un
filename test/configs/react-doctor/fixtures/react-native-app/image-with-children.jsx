import {Image, Text} from 'react-native';

export const Avatar = ({uri}) => (
  <Image source={{uri}}>
    <Text>Avatar</Text>
  </Image>
);
