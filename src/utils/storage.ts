import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  AUTH_TOKEN: '@auth_token',
  REFRESH_TOKEN: '@refresh_token',
  USER_DATA: '@user_data',
  ONBOARDING_COMPLETE: '@onboarding_complete',
};

let memoryCache: Record<string, string> = {};

export const storage = {
  async setAuthToken(token: string): Promise<void> {
    memoryCache[KEYS.AUTH_TOKEN] = token;
    try { await AsyncStorage.setItem(KEYS.AUTH_TOKEN, token); } catch (e) { console.warn('Storage write failed:', e); }
  },

  async getAuthToken(): Promise<string | null> {
    if (memoryCache[KEYS.AUTH_TOKEN]) return memoryCache[KEYS.AUTH_TOKEN];
    try { return await AsyncStorage.getItem(KEYS.AUTH_TOKEN); } catch (e) { return null; }
  },

  async setRefreshToken(token: string): Promise<void> {
    memoryCache[KEYS.REFRESH_TOKEN] = token;
    try { await AsyncStorage.setItem(KEYS.REFRESH_TOKEN, token); } catch (e) { console.warn('Storage write failed:', e); }
  },

  async getRefreshToken(): Promise<string | null> {
    if (memoryCache[KEYS.REFRESH_TOKEN]) return memoryCache[KEYS.REFRESH_TOKEN];
    try { return await AsyncStorage.getItem(KEYS.REFRESH_TOKEN); } catch (e) { return null; }
  },

  async setUserData(user: any): Promise<void> {
    memoryCache[KEYS.USER_DATA] = JSON.stringify(user);
    try { await AsyncStorage.setItem(KEYS.USER_DATA, JSON.stringify(user)); } catch (e) { console.warn('Storage write failed:', e); }
  },

  async getUserData(): Promise<any | null> {
    if (memoryCache[KEYS.USER_DATA]) return JSON.parse(memoryCache[KEYS.USER_DATA]);
    try {
      const data = await AsyncStorage.getItem(KEYS.USER_DATA);
      return data ? JSON.parse(data) : null;
    } catch (e) { return null; }
  },

  async setOnboardingComplete(complete: boolean): Promise<void> {
    memoryCache[KEYS.ONBOARDING_COMPLETE] = JSON.stringify(complete);
    try { await AsyncStorage.setItem(KEYS.ONBOARDING_COMPLETE, JSON.stringify(complete)); } catch (e) { console.warn('Storage write failed:', e); }
  },

  async getOnboardingComplete(): Promise<boolean> {
    if (memoryCache[KEYS.ONBOARDING_COMPLETE]) return JSON.parse(memoryCache[KEYS.ONBOARDING_COMPLETE]);
    try {
      const data = await AsyncStorage.getItem(KEYS.ONBOARDING_COMPLETE);
      return data ? JSON.parse(data) : false;
    } catch (e) { return false; }
  },

  async clearAuth(): Promise<void> {
    delete memoryCache[KEYS.AUTH_TOKEN];
    delete memoryCache[KEYS.REFRESH_TOKEN];
    delete memoryCache[KEYS.USER_DATA];
    try { await AsyncStorage.multiRemove([KEYS.AUTH_TOKEN, KEYS.REFRESH_TOKEN, KEYS.USER_DATA]); } catch (e) { console.warn('Storage clear failed:', e); }
  },

  async clearAll(): Promise<void> {
    memoryCache = {};
    try { await AsyncStorage.clear(); } catch (e) { console.warn('Storage clear failed:', e); }
  },
};
