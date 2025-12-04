// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  TIMEOUT: 10000,
};

// API Endpoints
export const API_ENDPOINTS = {
  // Auth
  LOGIN: '/auth/login',
  REGISTER: '/auth/register',
  LOGOUT: '/auth/logout',
  
  // Student
  STUDENT: (id: string | number) => `/students/${id}`,
  UPDATE_STUDENT: (id: string | number) => `/students/${id}`,
  COMPLETED_COURSES: (id: string | number) => `/students/${id}/completed-courses`,
  
  // Courses
  COURSES: '/courses',
  COURSE_DETAIL: (id: string | number) => `/courses/${id}`,
  SEARCH_COURSES: '/courses/search',
  
  // Recommendations
  REQUIREMENTS: (studentId: string | number) => `/recommendations/requirements/${studentId}`,
  NEXT_SEMESTER: '/recommendations/next-semester',
  POPULAR: '/recommendations/popular',
};

// Recommendation Types
export const RECOMMENDATION_TYPES = {
  REQUIREMENTS: 'requirements',
  NEXT_SEMESTER: 'next-semester',
  POPULAR: 'popular',
};

// Difficulty Levels
export const DIFFICULTY_LEVELS = {
  INTRODUCTORY: 'Introductory',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

// Semester Generator
export const generateSemesters = () => {
  const semesters = [];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  
  // Determine current semester logic
  let startYear = currentYear;
  // Month is 0-indexed, so 8 is September
  let startSeason = currentMonth >= 8 ? 'Fall' : 'Spring';
  
  for (let i = 0; i < 6; i++) {
    const season = i % 2 === 0 ? startSeason : (startSeason === 'Fall' ? 'Spring' : 'Fall');
    // Increment year every 2 semesters (Fall -> Spring -> Fall (next year))
    // Logic: if start is Fall: Fall(0), Spring(1) -> same academic year? usually Fall is start.
    // Simple logic as per request:
    const yearOffset = Math.floor(i / 2);
    const year = startYear + yearOffset; 
    
    // Correction for Spring being the start of a calendar year
    // If start is Spring 2025 -> Fall 2025 -> Spring 2026
    // If start is Fall 2025 -> Spring 2026 -> Fall 2026
    
    let displayYear = year;
    if (startSeason === 'Fall') {
         if (season === 'Spring') displayYear += 1;
    }
    
    semesters.push(`${season} ${displayYear}`);
  }
  
  return semesters;
};

// Local Storage Keys
export const STORAGE_KEYS = {
  TOKEN: 'auth_token',
  USER: 'user_info',
  STUDENT_ID: 'student_id',
};

// Pagination Configuration
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50],
};

// Route Paths
export const ROUTES = {
  LOGIN: '/login',
  REGISTER: '/register',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  COURSES: '/courses',
  COURSE_DETAIL: '/courses/:id',
  RECOMMENDATIONS: '/recommendations',
};

// Grade Options
export const GRADE_OPTIONS = ['A', 'A-', 'B+', 'B', 'B-', 'C+', 'C', 'F'];

// Validation Rules
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PASSWORD_MIN_LENGTH: 6,
  GPA_MIN: 0.0,
  GPA_MAX: 4.0,
};
