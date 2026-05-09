import { useState, useEffect, useCallback } from 'react';
import { User } from '@types/index';
import apiService from '@services/api';
import socketService from '@services/socket';
import { storage } from '@utils/storage';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await storage.getAuthToken();
      if (token) {
        const userData = await apiService.getProfile();
        setUser(userData);
        setIsAuthenticated(true);
        await socketService.connect();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      await storage.clearAuth();
    } finally {
      setLoading(false);
    }
  };

  const login = useCallback(async (email: string, password: string) => {
    try {
      const response = await apiService.login(email, password);
      setUser(response.user);
      setIsAuthenticated(true);
      await socketService.connect();
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  const signup = useCallback(async (userData: any) => {
    try {
      const response = await apiService.signup(userData);
      setUser(response.user);
      setIsAuthenticated(true);
      await socketService.connect();
      return response;
    } catch (error) {
      throw error;
    }
  }, []);

  const logout = useCallback(async () => {
    try {
      await apiService.logout();
      socketService.disconnect();
      setUser(null);
      setIsAuthenticated(false);
      await storage.clearAuth();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  }, []);

  const updateUser = useCallback(async (updates: Partial<User>) => {
    try {
      const updatedUser = await apiService.updateProfile(updates);
      setUser(updatedUser);
      return updatedUser;
    } catch (error) {
      throw error;
    }
  }, []);

  return {
    user,
    loading,
    isAuthenticated,
    login,
    signup,
    logout,
    updateUser,
  };
};
