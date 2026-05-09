import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';
import { User } from '@types/index';
import { COLORS, SIZES, SHADOWS } from '@constants/theme';
import { calculateAge } from '@utils/validation';

const { width, height } = Dimensions.get('window');
const CARD_HEIGHT = height * 0.7;

interface ProfileCardProps {
  user: User;
  onInfoPress?: () => void;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ user, onInfoPress }) => {
  const age = calculateAge(user.dateOfBirth);

  return (
    <View style={styles.card}>
      <FastImage
        source={{ uri: user.photos[0] || 'https://via.placeholder.com/400' }}
        style={styles.image}
        resizeMode={FastImage.resizeMode.cover}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.8)']}
        style={styles.gradient}
      />
      <View style={styles.infoContainer}>
        <View style={styles.nameContainer}>
          <Text style={styles.name}>
            {user.firstName} {user.lastName}, {age}
          </Text>
          {user.verified && (
            <Icon name="checkmark-circle" size={24} color={COLORS.secondary} />
          )}
        </View>
        {user.occupation && (
          <View style={styles.row}>
            <Icon name="briefcase-outline" size={16} color={COLORS.white} />
            <Text style={styles.info}>{user.occupation}</Text>
          </View>
        )}
        {user.education && (
          <View style={styles.row}>
            <Icon name="school-outline" size={16} color={COLORS.white} />
            <Text style={styles.info}>{user.education}</Text>
          </View>
        )}
        {user.location.city && (
          <View style={styles.row}>
            <Icon name="location-outline" size={16} color={COLORS.white} />
            <Text style={styles.info}>{user.location.city}</Text>
          </View>
        )}
        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}
      </View>
      {onInfoPress && (
        <TouchableOpacity style={styles.infoButton} onPress={onInfoPress}>
          <Icon name="information-circle" size={28} color={COLORS.white} />
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    width: width - 32,
    height: CARD_HEIGHT,
    borderRadius: SIZES.radius * 2,
    overflow: 'hidden',
    backgroundColor: COLORS.white,
    ...SHADOWS.heavy,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  gradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: '50%',
  },
  infoContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: SIZES.padding * 1.5,
  },
  nameContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.base,
  },
  name: {
    fontSize: SIZES.h2,
    fontWeight: 'bold',
    color: COLORS.white,
    marginRight: SIZES.base,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.base / 2,
  },
  info: {
    fontSize: SIZES.font,
    color: COLORS.white,
    marginLeft: SIZES.base,
  },
  bio: {
    fontSize: SIZES.font,
    color: COLORS.white,
    marginTop: SIZES.base,
    lineHeight: 20,
  },
  infoButton: {
    position: 'absolute',
    top: SIZES.padding * 2,
    right: SIZES.padding,
    backgroundColor: COLORS.overlay,
    borderRadius: 20,
    padding: SIZES.base,
  },
});
