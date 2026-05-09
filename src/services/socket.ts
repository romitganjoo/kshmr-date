import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '@constants/config';
import { storage } from '@utils/storage';
import { Message, Match } from '@types/index';

class SocketService {
  private socket: Socket | null = null;
  private listeners: Map<string, Set<Function>> = new Map();

  async connect(): Promise<void> {
    const token = await storage.getAuthToken();
    if (!token) {
      throw new Error('No auth token');
    }

    this.socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    this.socket.on('connect', () => {
      console.log('Socket connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    this.socket.on('error', (error: any) => {
      console.error('Socket error:', error);
    });

    this.socket.on('new_message', (message: Message) => {
      this.emit('new_message', message);
    });

    this.socket.on('new_match', (match: Match) => {
      this.emit('new_match', match);
    });

    this.socket.on('message_read', (data: { matchId: string; messageIds: string[] }) => {
      this.emit('message_read', data);
    });

    this.socket.on('typing', (data: { matchId: string; userId: string; isTyping: boolean }) => {
      this.emit('typing', data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
    this.listeners.clear();
  }

  on(event: string, callback: Function): void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event)!.add(callback);
  }

  off(event: string, callback: Function): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.delete(callback);
    }
  }

  private emit(event: string, data: any): void {
    const eventListeners = this.listeners.get(event);
    if (eventListeners) {
      eventListeners.forEach(callback => callback(data));
    }
  }

  sendMessage(matchId: string, content: string): void {
    if (this.socket) {
      this.socket.emit('send_message', { matchId, content });
    }
  }

  markAsRead(matchId: string, messageIds: string[]): void {
    if (this.socket) {
      this.socket.emit('mark_read', { matchId, messageIds });
    }
  }

  sendTyping(matchId: string, isTyping: boolean): void {
    if (this.socket) {
      this.socket.emit('typing', { matchId, isTyping });
    }
  }

  joinMatch(matchId: string): void {
    if (this.socket) {
      this.socket.emit('join_match', { matchId });
    }
  }

  leaveMatch(matchId: string): void {
    if (this.socket) {
      this.socket.emit('leave_match', { matchId });
    }
  }
}

export default new SocketService();
