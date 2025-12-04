import api from '@/api/axios';
import type { StudentProfile, Course } from '@/types';
import { mockStudentProfile } from '@/mocks';

export const studentService = {
  getProfile: async (studentId?: string | number): Promise<StudentProfile> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockStudentProfile;
  },
  
  updateProfile: async (studentId: string | number, data: Partial<StudentProfile>): Promise<StudentProfile> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    // Simple object merge simulation
    Object.assign(mockStudentProfile, data);
    return { ...mockStudentProfile };
  },
  
  getCompletedCourses: async (studentId: string | number) => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    return mockStudentProfile.academicHistory;
  },

  addToPlan: async (studentId: string | number, course: Course): Promise<StudentProfile> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    const isAlreadyPlanned = mockStudentProfile.plannedCourses.some(c => c.id === course.id);
    if (!isAlreadyPlanned) {
      mockStudentProfile.plannedCourses = [...mockStudentProfile.plannedCourses, course];
    }
    return { ...mockStudentProfile };
  },

  removeFromPlan: async (studentId: string | number, courseId: string | number): Promise<StudentProfile> => {
    // @TODO: Replace with actual API call
    await new Promise(resolve => setTimeout(resolve, 300));
    mockStudentProfile.plannedCourses = mockStudentProfile.plannedCourses.filter(c => String(c.id) !== String(courseId));
    return { ...mockStudentProfile };
  }
};
