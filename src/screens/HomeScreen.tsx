import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Animated,
} from 'react-native';
import Swiper from 'react-native-deck-swiper';
import Icon from 'react-native-vector-icons/Ionicons';
import { ProfileCard } from '@components/ProfileCard';
import { User } from '@types/index';
import apiService from '@services/api';
import { COLORS, SIZES } from '@constants/theme';
import { TouchableOpacity } from 'react-native-gesture-handler';

export const HomeScreen: React.FC<{ navigation: any }> = ({ navigation }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const swiperRef = useRef<any>(null);

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      setLoading(true);
      const data = await apiService.getDiscoverUsers(20);
      setUsers(data);
    } catch (error) {
      console.error('Failed to load users:', error);
      Alert.alert('Error', 'Failed to load profiles');
    } finally {
      setLoading(false);
    }
  };

  const handleSwipe = async (index: number, action: 'like' | 'pass' | 'superlike') => {
    const user = users[index];
    if (!user) return;

    try {
      const result = await apiService.swipe(user.id, action);
      if (result.match) {
        Alert.alert(
          "It's a Match! 🎉",
          `You and ${user.firstName} liked each other!`,
          [
            { text: 'Send Message', onPress: () => navigation.navigate('Chat', { matchId: result.match!.id }) },
            { text: 'Keep Swiping', style: 'cancel' },
          ]
        );
      }
    } catch (error) {
      console.error('Swipe failed:', error);
    }

    if (index === users.length - 3) {
      loadUsers();
    }
  };

  const handleSwipeRight = (index: number) => {
    handleSwipe(index, 'like');
  };

  const handleSwipeLeft = (index: number) => {
    handleSwipe(index, 'pass');
  };

  const handleSwipeTop = (index: number) => {
    handleSwipe(index, 'superlike');
  };

  if (loading && users.length === 0) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (users.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.emptyContainer}>
          <Icon name="people-outline" size={80} color={COLORS.textSecondary} />
          <Text style={styles.emptyText}>No more profiles</Text>
          <Text style={styles.emptySubtext}>Check back later for new matches</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>Kashmiri Dating</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
          <Icon name="person-circle-outline" size={32} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.swiperContainer}>
        <Swiper
          ref={swiperRef}
          cards={users}
          renderCard={(card: User) => <ProfileCard user={card} />}
          onSwipedRight={handleSwipeRight}
          onSwipedLeft={handleSwipeLeft}
          onSwipedTop={handleSwipeTop}
          cardIndex={currentIndex}
          backgroundColor={COLORS.background}
          stackSize={3}
          stackScale={10}
          stackSeparation={14}
          animateCardOpacity
          verticalSwipe={true}
          horizontalSwipe={true}
          overlayLabels={{
            left: {
              title: 'NOPE',
              style: {
                label: {
                  backgroundColor: COLORS.nope,
                  color: COLORS.white,
                  fontSize: 24,
                  fontWeight: 'bold',
                  padding: 10,
                  borderRadius: 10,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-end',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: -30,
                },
              },
            },
            right: {
              title: 'LIKE',
              style: {
                label: {
                  backgroundColor: COLORS.like,
                  color: COLORS.white,
                  fontSize: 24,
                  fontWeight: 'bold',
                  padding: 10,
                  borderRadius: 10,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  justifyContent: 'flex-start',
                  marginTop: 30,
                  marginLeft: 30,
                },
              },
            },
            top: {
              title: 'SUPER LIKE',
              style: {
                label: {
                  backgroundColor: COLORS.superlike,
                  color: COLORS.white,
                  fontSize: 24,
                  fontWeight: 'bold',
                  padding: 10,
                  borderRadius: 10,
                },
                wrapper: {
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                },
              },
            },
          }}
        />
      </View>

      <View style={styles.buttonsContainer}>
        <TouchableOpacity
          style={[styles.button, styles.nopeButton]}
          onPress={() => swiperRef.current?.swipeLeft()}>
          <Icon name="close" size={32} color={COLORS.nope} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.superlikeButton]}
          onPress={() => swiperRef.current?.swipeTop()}>
          <Icon name="star" size={24} color={COLORS.superlike} />
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.likeButton]}
          onPress={() => swiperRef.current?.swipeRight()}>
          <Icon name="heart" size={32} color={COLORS.like} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SIZES.padding * 2,
    paddingVertical: SIZES.padding,
  },
  logo: {
    fontSize: SIZES.h3,
    fontWeight: 'bold',
    color: COLORS.primary,
  },
  swiperContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.padding * 2,
  },
  emptyText: {
    fontSize: SIZES.h3,
    fontWeight: 'bold',
    color: COLORS.text,
    marginTop: SIZES.padding,
  },
  emptySubtext: {
    fontSize: SIZES.medium,
    color: COLORS.textSecondary,
    marginTop: SIZES.base,
  },
  buttonsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SIZES.padding * 2,
    paddingHorizontal: SIZES.padding,
  },
  button: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: SIZES.padding,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  nopeButton: {
    borderWidth: 2,
    borderColor: COLORS.nope,
  },
  superlikeButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: COLORS.superlike,
  },
  likeButton: {
    borderWidth: 2,
    borderColor: COLORS.like,
  },
});
