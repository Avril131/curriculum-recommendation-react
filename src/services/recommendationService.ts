import api from '@/api/axios';
import type { Recommendation } from '@/types';
import { mockRecommendations } from '@/mocks';

export const recommendationService = {
  getRecommendations: async (studentId?: string | number, type?: string): Promise<Recommendation[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    
    if (type) {
      return mockRecommendations.filter(rec => rec.type === type);
    }
    return mockRecommendations;
  },
  
  getRequirementsRecommendations: async (studentId: string | number): Promise<Recommendation[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockRecommendations.filter(rec => rec.type === 'Degree Requirements');
  },
  
  getNextSemesterRecommendations: async (): Promise<Recommendation[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockRecommendations.filter(rec => rec.type === 'Next Semester');
  },
  
  getPopularRecommendations: async (): Promise<Recommendation[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockRecommendations.filter(rec => rec.type === 'Popular');
  }
};
