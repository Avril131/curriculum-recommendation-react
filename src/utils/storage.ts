import { STORAGE_KEYS } from '@/utils/constants';

export const storage = {
  // Token Operations
  setToken: (token: string) => {
    localStorage.setItem(STORAGE_KEYS.TOKEN, token);
  },
  
  getToken: () => {
    return localStorage.getItem(STORAGE_KEYS.TOKEN);
  },
  
  removeToken: () => {
    localStorage.removeItem(STORAGE_KEYS.TOKEN);
  },
  
  // User Info Operations
  setUser: (user: any) => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  },
  
  getUser: () => {
    const user = localStorage.getItem(STORAGE_KEYS.USER);
    return user ? JSON.parse(user) : null;
  },
  
  removeUser: () => {
    localStorage.removeItem(STORAGE_KEYS.USER);
  },
  
  // Student ID Operations
  setStudentId: (id: string | number) => {
    localStorage.setItem(STORAGE_KEYS.STUDENT_ID, id.toString());
  },
  
  getStudentId: () => {
    return localStorage.getItem(STORAGE_KEYS.STUDENT_ID);
  },
  
  // Clear All
  clearAll: () => {
    localStorage.clear();
  },
};
