import api from '@/api/axios';
import type { Course } from '@/types';
import { mockCourses } from '@/mocks';

export const courseService = {
  getCourses: async (): Promise<Course[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockCourses;
  },
  
  getCourseById: async (id: string | number): Promise<Course> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    const course = mockCourses.find(c => String(c.id) === String(id));
    if (!course) {
      throw new Error('Course not found');
    }
    return course;
  },
  
  searchCourses: async (query: string): Promise<Course[]> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    const lowerQuery = query.toLowerCase();
    return mockCourses.filter(c => 
      c.code.toLowerCase().includes(lowerQuery) ||
      c.title.toLowerCase().includes(lowerQuery) ||
      c.description.toLowerCase().includes(lowerQuery)
    );
  }
};
