import api from '@/api/axios';
import type { EnrollmentResponseVO, Course } from '@/types';
import { API_ENDPOINTS } from '@/utils/constants';

// Request/Response types for enrollment operations
export interface RegisterCurrentRequest {
  courseId: number | string;
}

export interface DropEnrollmentResponse {
  id: number | string;
  status: string; // "DROPPED"
  [key: string]: any;
}

export interface CompleteEnrollmentRequest {
  grade: string; // "A", "B", etc.
}

export interface CompleteEnrollmentResponse {
  id: number | string;
  status: string; // "COMPLETED"
  grade: string;
  [key: string]: any;
}

export const enrollmentService = {
  // Register for current semester course
  registerCurrent: async (courseId: number | string): Promise<EnrollmentResponseVO> => {
    const response = await api.post<EnrollmentResponseVO>(
      API_ENDPOINTS.REGISTER_CURRENT,
      { courseId }
    );
    return response.data;
  },

  // Get current semester enrollments
  getCurrentSemester: async (studentId: string | number): Promise<EnrollmentResponseVO[]> => {
    const response = await api.get<EnrollmentResponseVO[]>(
      API_ENDPOINTS.CURRENT_SEMESTER(studentId)
    );
    return response.data;
  },

  // Drop enrollment (withdraw from course)
  dropEnrollment: async (enrollmentId: string | number): Promise<DropEnrollmentResponse> => {
    const response = await api.put<DropEnrollmentResponse>(
      API_ENDPOINTS.DROP_ENROLLMENT(enrollmentId)
    );
    return response.data;
  },

  // Complete enrollment (submit grade)
  completeEnrollment: async (
    enrollmentId: string | number,
    grade: string
  ): Promise<CompleteEnrollmentResponse> => {
    const response = await api.put<CompleteEnrollmentResponse>(
      API_ENDPOINTS.COMPLETE_ENROLLMENT(enrollmentId),
      { grade }
    );
    return response.data;
  },

  // Get completed enrollments (same as COMPLETED_COURSES but using enrollment endpoint)
  getCompletedEnrollments: async (studentId: string | number): Promise<EnrollmentResponseVO[]> => {
    const response = await api.get<EnrollmentResponseVO[]>(
      API_ENDPOINTS.COMPLETED_ENROLLMENTS(studentId)
    );
    return response.data;
  },
};

