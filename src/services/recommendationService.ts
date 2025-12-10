import api from '@/api/axios';
import type { Recommendation, RecommendationRaw, Course } from '@/types';
import { API_ENDPOINTS } from '@/utils/constants';

// Helper to normalize difficulty from backend format to frontend format
const normalizeDifficulty = (difficulty: string): 'Beginner' | 'Intermediate' | 'Advanced' => {
  const upper = difficulty.toUpperCase();
  if (upper.includes('BEGINNER') || upper.includes('INTRODUCTORY')) {
    return 'Beginner';
  }
  if (upper.includes('ADVANCED')) {
    return 'Advanced';
  }
  return 'Intermediate'; // Default to Intermediate
};

// Helper to check if a semester is next semester or future (exclude current semester)
const isNextOrFutureSemester = (semester: string | null | undefined): boolean => {
  if (!semester || semester === 'Fall/Spring' || semester.includes('/')) {
    return true; // Assume available if flexible
  }
  
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const isFall = currentMonth >= 8; // August or later
  
  // Parse semester string (e.g., "Fall 2025" or "Spring 2026")
  const parts = semester.split(' ');
  if (parts.length < 2) return true; // If can't parse, include it
  
  const season = parts[0];
  const year = parseInt(parts[1]);
  
  if (isNaN(year)) return true; // If can't parse year, include it
  
  // Determine next semester
  let nextSemesterSeason: string;
  let nextSemesterYear: number;
  
  if (isFall) {
    // Currently in Fall, next semester is Spring of next year
    nextSemesterSeason = 'Spring';
    nextSemesterYear = currentYear + 1;
  } else {
    // Currently in Spring, next semester is Fall of current year
    nextSemesterSeason = 'Fall';
    nextSemesterYear = currentYear;
  }
  
  // Check if course is for next semester or later
  if (season === nextSemesterSeason) {
    return year >= nextSemesterYear;
  } else if (season === 'Fall' && nextSemesterSeason === 'Spring') {
    // Course is Fall, next semester is Spring, so include Fall of nextSemesterYear or later
    return year >= nextSemesterYear;
  } else if (season === 'Spring' && nextSemesterSeason === 'Fall') {
    // Course is Spring, next semester is Fall, so include Spring of next year or later
    return year > nextSemesterYear;
  }
  
  // If year is greater than next semester year, include it
  return year > nextSemesterYear;
};

// Helper to normalize backend recommendation response to frontend Recommendation type
const normalizeRecommendation = (
  rawRec: RecommendationRaw,
  type: 'Degree Requirements' | 'Next Semester' | 'Popular'
): Recommendation => {
  // Build Course object from raw recommendation data
  const course: Course = {
    id: rawRec.courseId,
    code: rawRec.courseCode,
    title: rawRec.courseName,
    description: rawRec.description || '',
    credits: rawRec.credits || 0, // Default to 0 if null
    difficulty: rawRec.difficulty ? normalizeDifficulty(rawRec.difficulty) : 'Intermediate', // Default to Intermediate if null
    semester: 'Fall/Spring', // Default, can be updated if available
    professor: 'TBD', // Default, can be updated if available
    enrolled: 0, // Default, can be updated if available
    capacity: 0, // Default, can be updated if available
  };

  return {
    id: rawRec.id || rawRec.courseId,
    course: course,
    score: rawRec.matchScore,
    reason: rawRec.reason,
    type: type,
  };
};

// Filter recommendations to only include next semester and future semesters (exclude current semester)
const filterFutureSemesterRecommendations = (recommendations: Recommendation[]): Recommendation[] => {
  return recommendations.filter(rec => {
    const semester = rec.course.semester;
    return isNextOrFutureSemester(semester);
  });
};

export const recommendationService = {
  getRecommendations: async (studentId?: string | number, type?: string, limit?: number): Promise<Recommendation[]> => {
    // If no type specified, return all types by combining results from specific endpoints
    if (!type) {
      if (!studentId) {
        // Return all types without studentId
        const [nextSemester, popular] = await Promise.all([
          recommendationService.getNextSemesterRecommendations(undefined, limit),
          recommendationService.getPopularRecommendations(undefined, limit),
        ]);
        return [...nextSemester, ...popular];
      } else {
        // Return all types with studentId
        const [requirements, nextSemester, popular] = await Promise.all([
          recommendationService.getRequirementsRecommendations(studentId, limit),
          recommendationService.getNextSemesterRecommendations(studentId, limit),
          recommendationService.getPopularRecommendations(studentId, limit),
        ]);
        return [...requirements, ...nextSemester, ...popular];
      }
    }
    
    // Use specific endpoint based on type
    if (type === 'Degree Requirements' && studentId) {
      return recommendationService.getRequirementsRecommendations(studentId, limit);
    } else if (type === 'Next Semester') {
      return recommendationService.getNextSemesterRecommendations(studentId, limit);
    } else if (type === 'Popular') {
      return recommendationService.getPopularRecommendations(studentId, limit);
    }
    
    // Fallback: return empty array
    return [];
  },
  
  getRequirementsRecommendations: async (
    studentId: string | number,
    limit?: number
  ): Promise<Recommendation[]> => {
    // Using path parameter version: GET /recommendations/{studentId}/degree-requirements?limit=10
    const params: Record<string, string | number> = {};
    if (limit) {
      params.limit = limit;
    }
    const response = await api.get<RecommendationRaw[]>(
      API_ENDPOINTS.REQUIREMENTS_BY_ID(studentId),
      { params }
    );
    const recommendations = response.data.map(rec => normalizeRecommendation(rec, 'Degree Requirements'));
    return filterFutureSemesterRecommendations(recommendations);
  },
  
  getNextSemesterRecommendations: async (
    studentId?: string | number,
    limit?: number
  ): Promise<Recommendation[]> => {
    const params: Record<string, string | number> = {};
    if (studentId) {
      params.studentId = studentId;
    }
    if (limit) {
      params.limit = limit;
    }
    const response = await api.get<RecommendationRaw[]>(
      API_ENDPOINTS.NEXT_SEMESTER,
      { params }
    );
    const recommendations = response.data.map(rec => normalizeRecommendation(rec, 'Next Semester'));
    return filterFutureSemesterRecommendations(recommendations);
  },
  
  getPopularRecommendations: async (
    studentId?: string | number,
    limit?: number
  ): Promise<Recommendation[]> => {
    const params: Record<string, string | number> = {};
    if (studentId) {
      params.studentId = studentId;
    }
    if (limit) {
      params.limit = limit;
    }
    const response = await api.get<RecommendationRaw[]>(
      API_ENDPOINTS.POPULAR,
      { params }
    );
    const recommendations = response.data.map(rec => normalizeRecommendation(rec, 'Popular'));
    return filterFutureSemesterRecommendations(recommendations);
  }
};
