export const API_URL = __DEV__ 
  ? 'http://localhost:3000/api' 
  : 'https://your-production-api.com/api';

export const SOCKET_URL = __DEV__ 
  ? 'http://localhost:3000' 
  : 'https://your-production-api.com';

export const MAX_PHOTOS = 6;
export const MIN_AGE = 18;
export const MAX_AGE = 100;
export const DEFAULT_MAX_DISTANCE = 50;
export const SWIPE_THRESHOLD = 120;
export const SUPER_LIKES_PER_DAY = 5;
export const MATCHES_PER_PAGE = 20;
export const MESSAGES_PER_PAGE = 50;
