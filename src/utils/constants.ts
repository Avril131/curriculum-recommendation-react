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
  PLAN: (id: string | number) => `/students/${id}/plan`,
  ADD_TO_PLAN: (id: string | number) => `/students/${id}/plan`,
  REMOVE_FROM_PLAN: (id: string | number, courseId: string | number) => `/students/${id}/plan/${courseId}`,
  
  // Enrollments (Current Semester Course Management)
  REGISTER_CURRENT: '/enrollments/register-current',
  CURRENT_SEMESTER: (studentId: string | number) => `/enrollments/student/${studentId}/current-semester`,
  DROP_ENROLLMENT: (enrollmentId: string | number) => `/enrollments/${enrollmentId}/drop`,
  COMPLETE_ENROLLMENT: (enrollmentId: string | number) => `/enrollments/${enrollmentId}/complete`,
  COMPLETED_ENROLLMENTS: (studentId: string | number) => `/enrollments/student/${studentId}/completed`,
  
  // Courses
  COURSES: '/courses',
  COURSE_DETAIL: (id: string | number) => `/courses/${id}`,
  COURSES_BY_DIFFICULTY: (difficulty: string) => `/courses/difficulty/${difficulty}`,
  COURSES_BY_DEPARTMENT: (department: string) => `/courses/department/${department}`,
  COURSES_ACTIVE: '/courses/active',
  COURSES_AVAILABLE: (studentId: string | number) => `/courses/available/${studentId}`,
  COURSES_BY_CODE: (courseCode: string) => `/courses/code/${courseCode}`,
  SEARCH_COURSES: '/courses/search',
  
  // Recommendations
  REQUIREMENTS: '/recommendations/requirements', // Query parameter version: ?studentId=5&limit=10
  REQUIREMENTS_BY_ID: (studentId: string | number) => `/recommendations/${studentId}/degree-requirements`, // Path parameter version: /recommendations/5/degree-requirements?limit=10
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
