import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import FastImage from 'react-native-fast-image';
import Icon from 'react-native-vector-icons/Ionicons';
import { Message } from '@types/index';
import apiService from '@services/api';
import socketService from '@services/socket';
import { useAuthContext } from '@contexts/AuthContext';
import { COLORS, SIZES } from '@constants/theme';
import { format } from 'date-fns';

export const ChatScreen: React.FC<{ navigation: any; route: any }> = ({ navigation, route }) => {
  const { matchId, match } = route.params;
  const { user: currentUser } = useAuthContext();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [loading, setLoading] = useState(true);
  const flatListRef = useRef<FlatList>(null);

  const otherUser = match?.user1?.id === currentUser?.id ? match?.user2 : match?.user1;

  useEffect(() => {
    loadMessages();
    socketService.joinMatch(matchId);

    const handleNewMessage = (message: Message) => {
      if (message.matchId === matchId) {
        setMessages(prev => [message, ...prev]);
        apiService.markMessagesAsRead(matchId);
      }
    };

    socketService.on('new_message', handleNewMessage);

    return () => {
      socketService.off('new_message', handleNewMessage);
      socketService.leaveMatch(matchId);
    };
  }, [matchId]);

  const loadMessages = async () => {
    try {
      setLoading(true);
      const data = await apiService.getMessages(matchId);
      setMessages(data.reverse());
      await apiService.markMessagesAsRead(matchId);
    } catch (error) {
      console.error('Failed to load messages:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim()) return;

    const text = inputText.trim();
    setInputText('');

    try {
      await apiService.sendMessage(matchId, text);
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isOwnMessage = item.senderId === currentUser?.id;
    const messageTime = format(new Date(item.createdAt), 'h:mm a');

    return (
      <View style={[styles.messageContainer, isOwnMessage && styles.ownMessageContainer]}>
        <View style={[styles.messageBubble, isOwnMessage && styles.ownMessageBubble]}>
          <Text style={[styles.messageText, isOwnMessage && styles.ownMessageText]}>
            {item.content}
          </Text>
          <Text style={[styles.messageTime, isOwnMessage && styles.ownMessageTime]}>
            {messageTime}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="chevron-back" size={28} color={COLORS.text} />
        </TouchableOpacity>
        <FastImage
          source={{ uri: otherUser?.photos[0] || 'https://via.placeholder.com/40' }}
          style={styles.avatar}
        />
        <Text style={styles.headerTitle}>
          {otherUser?.firstName} {otherUser?.lastName}
        </Text>
        <TouchableOpacity style={styles.moreButton}>
          <Icon name="ellipsis-vertical" size={24} color={COLORS.text} />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.chatContainer}
        keyboardVerticalOffset={90}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={item => item.id}
          inverted
          contentContainerStyle={styles.messagesList}
          onContentSizeChange={() => flatListRef.current?.scrollToOffset({ offset: 0, animated: true })}
        />

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor={COLORS.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
          />
          <TouchableOpacity
            style={[styles.sendButton, !inputText.trim() && styles.sendButtonDisabled]}
            onPress={sendMessage}
            disabled={!inputText.trim()}>
            <Icon name="send" size={24} color={COLORS.white} />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SIZES.padding,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  backButton: {
    marginRight: SIZES.base,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: SIZES.padding,
  },
  headerTitle: {
    flex: 1,
    fontSize: SIZES.large,
    fontWeight: '600',
    color: COLORS.text,
  },
  moreButton: {
    padding: SIZES.base,
  },
  chatContainer: {
    flex: 1,
  },
  messagesList: {
    padding: SIZES.padding,
  },
  messageContainer: {
    marginBottom: SIZES.padding,
    alignItems: 'flex-start',
  },
  ownMessageContainer: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    maxWidth: '75%',
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius,
    padding: SIZES.padding,
  },
  ownMessageBubble: {
    backgroundColor: COLORS.primary,
  },
  messageText: {
    fontSize: SIZES.font,
    color: COLORS.text,
    marginBottom: 4,
  },
  ownMessageText: {
    color: COLORS.white,
  },
  messageTime: {
    fontSize: SIZES.small,
    color: COLORS.textSecondary,
  },
  ownMessageTime: {
    color: COLORS.white,
    opacity: 0.8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: SIZES.padding,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    backgroundColor: COLORS.white,
  },
  input: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: SIZES.radius * 2,
    paddingHorizontal: SIZES.padding,
    paddingVertical: SIZES.base,
    fontSize: SIZES.font,
    color: COLORS.text,
    maxHeight: 100,
    marginRight: SIZES.base,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
});
