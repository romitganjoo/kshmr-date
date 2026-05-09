export interface User {
  id: string;
  email: string;
  phone?: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bio?: string;
  photos: string[];
  location: {
    latitude: number;
    longitude: number;
    city?: string;
    state?: string;
  };
  preferences: {
    minAge: number;
    maxAge: number;
    maxDistance: number;
    interestedIn: ('male' | 'female' | 'other')[];
  };
  interests: string[];
  occupation?: string;
  education?: string;
  height?: number;
  religion?: string;
  verified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Match {
  id: string;
  userId1: string;
  userId2: string;
  user1: User;
  user2: User;
  matchedAt: string;
  lastMessage?: Message;
  unreadCount?: number;
}

export interface Message {
  id: string;
  matchId: string;
  senderId: string;
  receiverId: string;
  content: string;
  type: 'text' | 'image';
  read: boolean;
  createdAt: string;
}

export interface SwipeAction {
  userId: string;
  targetUserId: string;
  action: 'like' | 'pass' | 'superlike';
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'match' | 'message' | 'like';
  title: string;
  body: string;
  data?: any;
  read: boolean;
  createdAt: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refreshToken: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}
