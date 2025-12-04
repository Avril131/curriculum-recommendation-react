import api from '@/api/axios';
import type { AuthResponse, User } from '@/types';
import { mockUser } from '@/mocks';

export const authService = {
  login: async (email: string, password: string): Promise<AuthResponse> => {
    // @TODO: Replace with actual API call
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Mock response
    return {
      token: 'mock-jwt-token',
      user: mockUser
    };
  },
  
  register: async (fullName: string, email: string, password: string): Promise<AuthResponse> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return {
      token: 'mock-jwt-token',
      user: { ...mockUser, name: fullName, email }
    };
  },
  
  logout: async (): Promise<void> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 200));
  }
};
