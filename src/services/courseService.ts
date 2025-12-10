import api from '@/api/axios';
import type { Course, CourseRaw } from '@/types';
import { API_ENDPOINTS } from '@/utils/constants';

// Helper function to normalize difficulty
const normalizeDifficulty = (difficulty: string): 'Beginner' | 'Intermediate' | 'Advanced' => {
  const lower = difficulty.toLowerCase();
  if (lower.includes('beginner') || lower.includes('introductory')) {
    return 'Beginner';
  }
  if (lower.includes('advanced')) {
    return 'Advanced';
  }
  return 'Intermediate'; // Default to Intermediate
};

// Helper function to parse career tags
const parseCareerTags = (tags: string | null): string[] => {
  if (!tags) return [];
  return tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
};

// Convert backend CourseRaw to frontend Course format
const normalizeCourse = (data: CourseRaw): Course => {
  return {
    id: data.id,
    code: data.courseCode,
    title: data.courseName,
    description: data.description || '',
    credits: data.credits,
    difficulty: normalizeDifficulty(data.difficulty),
    semester: data.semester || 'Fall/Spring',
    professor: data.instructor || 'TBA',
    enrolled: data.currentEnrollment,
    capacity: data.capacity || 0,
    location: data.location || undefined,
    department: data.department || undefined,
    instructor: data.instructor || undefined,
    instructorEmail: data.instructorEmail || undefined,
    schedule: data.schedule || undefined,
    deliveryMode: data.deliveryMode || undefined,
    workload: data.workload || undefined,
    language: data.language || undefined,
    syllabus: data.syllabus || undefined,
    courseUrl: data.courseUrl || undefined,
    textbook: data.textbook || undefined,
    careerTags: parseCareerTags(data.careerTags),
    isCore: false, // Default, can be set based on business logic
    isRecommended: false, // Default, can be set based on recommendations
  };
};

export const courseService = {
  // Get all courses
  getCourses: async (): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.COURSES);
    return response.data.map(normalizeCourse);
  },
  
  // Get course by ID
  getCourseById: async (id: string | number): Promise<Course> => {
    const response = await api.get<CourseRaw>(API_ENDPOINTS.COURSE_DETAIL(id));
    return normalizeCourse(response.data);
  },
  
  // Search courses by query (code/name/description/careerTags)
  searchCourses: async (query: string): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.SEARCH_COURSES, {
      params: { query },
    });
    return response.data.map(normalizeCourse);
  },
  
  // Get courses by difficulty (BEGINNER/INTERMEDIATE/ADVANCED)
  getCoursesByDifficulty: async (difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.COURSES_BY_DIFFICULTY(difficulty));
    return response.data.map(normalizeCourse);
  },
  
  // Get courses by department
  getCoursesByDepartment: async (department: string): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.COURSES_BY_DEPARTMENT(department));
    return response.data.map(normalizeCourse);
  },
  
  // Get active courses only
  getActiveCourses: async (): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.COURSES_ACTIVE);
    return response.data.map(normalizeCourse);
  },
  
  // Get available courses for a student (not completed)
  getAvailableCourses: async (studentId: string | number): Promise<Course[]> => {
    const response = await api.get<CourseRaw[]>(API_ENDPOINTS.COURSES_AVAILABLE(studentId));
    return response.data.map(normalizeCourse);
  },
  
  // Get course by course code
  getCourseByCode: async (courseCode: string): Promise<Course> => {
    const response = await api.get<CourseRaw>(API_ENDPOINTS.COURSES_BY_CODE(courseCode));
    return normalizeCourse(response.data);
  }
};
