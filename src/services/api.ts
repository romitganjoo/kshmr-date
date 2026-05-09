import axios, { AxiosInstance, AxiosError } from 'axios';
import { API_URL } from '@constants/config';
import { storage } from '@utils/storage';
import { ApiResponse, AuthResponse, User, Match, Message, SwipeAction } from '@types/index';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.api.interceptors.request.use(
      async config => {
        const token = await storage.getAuthToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      error => Promise.reject(error)
    );

    this.api.interceptors.response.use(
      response => response,
      async (error: AxiosError) => {
        if (error.response?.status === 401) {
          await this.refreshToken();
        }
        return Promise.reject(error);
      }
    );
  }

  private async refreshToken(): Promise<void> {
    try {
      const refreshToken = await storage.getRefreshToken();
      if (!refreshToken) {
        throw new Error('No refresh token');
      }

      const response = await this.api.post<ApiResponse<AuthResponse>>('/auth/refresh', {
        refreshToken,
      });

      if (response.data.success && response.data.data) {
        await storage.setAuthToken(response.data.data.token);
        await storage.setRefreshToken(response.data.data.refreshToken);
      }
    } catch (error) {
      await storage.clearAuth();
      throw error;
    }
  }

  async login(email: string, password: string): Promise<AuthResponse> {
    const response = await this.api.post<ApiResponse<AuthResponse>>('/auth/login', {
      email,
      password,
    });
    if (response.data.success && response.data.data) {
      await storage.setAuthToken(response.data.data.token);
      await storage.setRefreshToken(response.data.data.refreshToken);
      await storage.setUserData(response.data.data.user);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Login failed');
  }

  async signup(userData: Partial<User> & { password: string }): Promise<AuthResponse> {
    const response = await this.api.post<ApiResponse<AuthResponse>>('/auth/signup', userData);
    if (response.data.success && response.data.data) {
      await storage.setAuthToken(response.data.data.token);
      await storage.setRefreshToken(response.data.data.refreshToken);
      await storage.setUserData(response.data.data.user);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Signup failed');
  }

  async logout(): Promise<void> {
    await this.api.post('/auth/logout');
    await storage.clearAuth();
  }

  async getProfile(): Promise<User> {
    const response = await this.api.get<ApiResponse<User>>('/users/me');
    if (response.data.success && response.data.data) {
      await storage.setUserData(response.data.data);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to fetch profile');
  }

  async updateProfile(updates: Partial<User>): Promise<User> {
    const response = await this.api.put<ApiResponse<User>>('/users/me', updates);
    if (response.data.success && response.data.data) {
      await storage.setUserData(response.data.data);
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to update profile');
  }

  async uploadPhoto(photo: any): Promise<string> {
    const formData = new FormData();
    formData.append('photo', {
      uri: photo.uri,
      type: photo.type || 'image/jpeg',
      name: photo.fileName || 'photo.jpg',
    } as any);

    const response = await this.api.post<ApiResponse<{ url: string }>>('/users/photos', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (response.data.success && response.data.data) {
      return response.data.data.url;
    }
    throw new Error(response.data.error || 'Failed to upload photo');
  }

  async deletePhoto(photoUrl: string): Promise<void> {
    await this.api.delete('/users/photos', { data: { photoUrl } });
  }

  async getDiscoverUsers(limit: number = 20): Promise<User[]> {
    const response = await this.api.get<ApiResponse<User[]>>('/discover', {
      params: { limit },
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return [];
  }

  async swipe(targetUserId: string, action: 'like' | 'pass' | 'superlike'): Promise<{ match?: Match }> {
    const response = await this.api.post<ApiResponse<{ match?: Match }>>('/swipes', {
      targetUserId,
      action,
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Swipe failed');
  }

  async getMatches(): Promise<Match[]> {
    const response = await this.api.get<ApiResponse<Match[]>>('/matches');
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return [];
  }

  async getMessages(matchId: string, page: number = 1): Promise<Message[]> {
    const response = await this.api.get<ApiResponse<Message[]>>(`/matches/${matchId}/messages`, {
      params: { page },
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    return [];
  }

  async sendMessage(matchId: string, content: string, type: 'text' | 'image' = 'text'): Promise<Message> {
    const response = await this.api.post<ApiResponse<Message>>(`/matches/${matchId}/messages`, {
      content,
      type,
    });
    if (response.data.success && response.data.data) {
      return response.data.data;
    }
    throw new Error(response.data.error || 'Failed to send message');
  }

  async markMessagesAsRead(matchId: string): Promise<void> {
    await this.api.put(`/matches/${matchId}/read`);
  }

  async unmatch(matchId: string): Promise<void> {
    await this.api.delete(`/matches/${matchId}`);
  }

  async reportUser(userId: string, reason: string): Promise<void> {
    await this.api.post('/reports', { userId, reason });
  }

  async blockUser(userId: string): Promise<void> {
    await this.api.post('/blocks', { userId });
  }
}

export default new ApiService();
