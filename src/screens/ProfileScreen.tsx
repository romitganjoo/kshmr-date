import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/Ionicons';
import { launchImageLibrary } from 'react-native-image-picker';
import { useAuthContext } from '@contexts/AuthContext';
import { Button } from '@components/Button';
import apiService from '@services/api';
import { COLORS, SIZES } from '@constants/theme';
import { calculateAge } from '@utils/validation';

export const ProfileScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const { user, logout, updateUser } = useAuthContext();
  const [uploading, setUploading] = useState(false);

  if (!user) return null;

  const age = calculateAge(user.dateOfBirth);

  const handleAddPhoto = async () => {
    try {
      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 1024,
        maxHeight: 1024,
      });

      if (result.assets && result.assets[0]) {
        setUploading(true);
        const photoUrl = await apiService.uploadPhoto(result.assets[0]);
        await updateUser({
          photos: [...user.photos, photoUrl],
        });
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to upload photo');
    } finally {
      setUploading(false);
    }
  };

  const handleDeletePhoto = async (photoUrl: string) => {
    Alert.alert(
      'Delete Photo',
      'Are you sure you want to delete this photo?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              await apiService.deletePhoto(photoUrl);
              await updateUser({
                photos: user.photos.filter(p => p !== photoUrl),
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to delete photo');
            }
          },
        },
      ]
    );
  };

  const handleLogout = () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Logout', style: 'destructive', onPress: logout },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Profile</Text>
          <TouchableOpacity onPress={() => navigation.navigate('EditProfile')}>
            <Icon name="create-outline" size={28} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        <View style={styles.profileInfo}>
          <Text style={styles.name}>
            {user.firstName} {user.lastName}, {age}
          </Text>
          {user.verified && (
            <Icon name="checkmark-circle" size={24} color={COLORS.secondary} />
          )}
        </View>

        {user.bio && <Text style={styles.bio}>{user.bio}</Text>}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Photos</Text>
          <View style={styles.photosGrid}>
            {user.photos.map((photo, index) => (
              <TouchableOpacity
                key={index}
                style={styles.photoContainer}
                onLongPress={() => handleDeletePhoto(photo)}>
                <FastImage source={{ uri: photo }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => handleDeletePhoto(photo)}>
                  <Icon name="close-circle" size={24} color={COLORS.error} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
            {user.photos.length < 6 && (
              <TouchableOpacity
                style={styles.addPhotoButton}
                onPress={handleAddPhoto}
                disabled={uploading}>
                <Icon name="add" size={40} color={COLORS.textSecondary} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Details</Text>
          {user.occupation && (
            <View style={styles.detailRow}>
              <Icon name="briefcase-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>{user.occupation}</Text>
            </View>
          )}
          {user.education && (
            <View style={styles.detailRow}>
              <Icon name="school-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>{user.education}</Text>
            </View>
          )}
          {user.location.city && (
            <View style={styles.detailRow}>
              <Icon name="location-outline" size={20} color={COLORS.textSecondary} />
              <Text style={styles.detailText}>{user.location.city}</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Preferences</Text>
          <View style={styles.detailRow}>
            <Icon name="people-outline" size={20} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>
              Age: {user.preferences.minAge} - {user.preferences.maxAge}
            </Text>
          </View>
          <View style={styles.detailRow}>
            <Icon name="navigate-outline" size={20} color={COLORS.textSecondary} />
            <Text style={styles.detailText}>
              Distance: {user.preferences.maxDistance} km
            </Text>
          </View>
        </View>

        <Button
          title="Settings"
          onPress={() => navigation.navigate('Settings')}
          variant="outline"
          style={styles.button}
        />

        <Button
          title="Logout"
          onPress={handleLogout}
          variant="outline"
          style={styles.button}
        />
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    padding: SIZES.padding * 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.padding * 2,
  },
  title: {
    fontSize: SIZES.h2,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  profileInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  name: {
    fontSize: SIZES.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginRight: SIZES.base,
  },
  bio: {
    fontSize: SIZES.font,
    color: COLORS.textSecondary,
    marginBottom: SIZES.padding * 2,
    lineHeight: 22,
  },
  section: {
    marginBottom: SIZES.padding * 2,
  },
  sectionTitle: {
    fontSize: SIZES.large,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.padding,
  },
  photosGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -SIZES.base / 2,
  },
  photoContainer: {
    width: '31%',
    aspectRatio: 0.75,
    margin: SIZES.base / 2,
    borderRadius: SIZES.radius,
    overflow: 'hidden',
  },
  photo: {
    width: '100%',
    height: '100%',
  },
  deleteButton: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: COLORS.white,
    borderRadius: 12,
  },
  addPhotoButton: {
    width: '31%',
    aspectRatio: 0.75,
    margin: SIZES.base / 2,
    borderRadius: SIZES.radius,
    borderWidth: 2,
    borderColor: COLORS.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.surface,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.padding,
  },
  detailText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    marginLeft: SIZES.padding,
  },
  button: {
    marginBottom: SIZES.padding,
  },
});
