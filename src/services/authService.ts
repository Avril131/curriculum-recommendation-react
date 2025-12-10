import api from '@/api/axios';
import type { AuthResponse, AuthResponseRaw, User } from '@/types';
import { API_ENDPOINTS } from '@/utils/constants';
import { storage } from '@/utils/storage';

// Helper function to normalize backend response to AuthResponse
const normalizeAuthResponse = (data: AuthResponseRaw): AuthResponse => {
  const user: User = {
    id: data.userId,
    name: data.name,
    email: data.email,
    role: data.role.toLowerCase() as 'student' | 'admin',
    nuid: data.nuid || undefined,
    username: data.username,
  };

  return {
    token: data.token,
    user,
    studentId: data.studentId,
  };
};

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    const response = await api.post<AuthResponseRaw>(API_ENDPOINTS.LOGIN, {
      email,
      password,
    });
    
    // Normalize response
    const normalizedResponse = normalizeAuthResponse(response.data);
    
    // Store token and user info
    if (normalizedResponse.token) {
      storage.setToken(normalizedResponse.token);
      storage.setUser(normalizedResponse.user);
      // Only store studentId if it's explicitly provided (not userId)
      // Note: user.id is userId, not studentId - they are different!
      if (normalizedResponse.studentId) {
        storage.setStudentId(normalizedResponse.studentId);
      }
    }
    
    return normalizedResponse;
  },
  
  register: async (
    firstName: string,
    lastName: string,
    username: string,
    email: string,
    password: string
  ): Promise<AuthResponse> => {
    const response = await api.post<AuthResponseRaw>(API_ENDPOINTS.REGISTER, {
      firstName,
      lastName,
      username,
      email,
      password,
      major: 'Information Systems',
    });
    
    // Normalize response
    const normalizedResponse = normalizeAuthResponse(response.data);
    
    // Store token and user info
    if (normalizedResponse.token) {
      storage.setToken(normalizedResponse.token);
      storage.setUser(normalizedResponse.user);
      // Only store studentId if it's explicitly provided (not userId)
      // Note: user.id is userId, not studentId - they are different!
      if (normalizedResponse.studentId) {
        storage.setStudentId(normalizedResponse.studentId);
      }
    }
    
    return normalizedResponse;
  },
  
  logout: async (): Promise<void> => {
    try {
      await api.post(API_ENDPOINTS.LOGOUT);
    } catch (error) {
      // Even if API call fails, clear local storage
      console.error('Logout API error:', error);
    } finally {
      // Clear local storage
      storage.clearAll();
    }
  }
};
