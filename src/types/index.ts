// User & Auth Types
export interface User {
  id: number | string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  nuid?: string;
  username?: string;
}

// Backend Auth Response Format
export interface AuthResponseRaw {
  token: string;
  tokenType?: string;
  expiresIn?: number;
  userId: number;
  username: string;
  email: string;
  role: string; // "STUDENT" | "ADMIN" etc.
  name: string;
  nuid?: string | null;
  studentId?: number;
}

// Normalized Auth Response
export interface AuthResponse {
  token: string;
  user: User;
  studentId?: number;
}

// Prerequisite Types
export interface Prerequisite {
  id: number | string;
  courseId: number | string;
  prerequisiteCourseId: number | string;
  logicType: 'AND' | 'OR';
}

export interface PrerequisiteInfo {
  courseId: number | string;
  courseCode: string;
  courseTitle: string;
  isCompleted?: boolean;
}

export interface PrerequisiteGroup {
  logicType: 'AND' | 'OR';
  courses: PrerequisiteInfo[];
}

// Backend Course Response Format
export interface CourseRaw {
  id: number;
  courseCode: string;
  courseName: string;
  description: string | null;
  credits: number;
  difficulty: string; // "Beginner" | "Intermediate" | "Advanced" | "INTERMEDIATE" etc.
  department: string | null;
  semester: string | null;
  isActive: boolean;
  instructor: string | null;
  instructorEmail: string | null;
  location: string | null;
  schedule: string | null;
  deliveryMode: string | null;
  workload: string | null;
  language: string | null;
  capacity: number | null;
  currentEnrollment: number;
  syllabus: string | null;
  courseUrl: string | null;
  textbook: string | null;
  careerTags: string | null; // Comma-separated string
  createdAt: string;
  updatedAt: string;
}

// Course Types (Frontend format)
export interface Course {
  id: number | string;
  code: string;
  title: string;
  description: string;
  credits: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  semester: string;
  professor: string;
  enrolled: number;
  capacity: number;
  location?: string;
  isCore?: boolean;
  isRecommended?: boolean;
  department?: string;
  instructor?: string;
  instructorEmail?: string;
  schedule?: string;
  deliveryMode?: string;
  workload?: string;
  language?: string;
  syllabus?: string;
  courseUrl?: string;
  textbook?: string;
  careerTags?: string[];
  
  // Prerequisite fields
  prerequisites?: PrerequisiteInfo[];        // Simple list for display
  prerequisitesComplex?: PrerequisiteGroup[]; // Complex logic
  prerequisiteIds?: (number | string)[];      // IDs only
  
  matchPercentage?: number;
  matchReason?: string;
}

// Raw Student Profile Response from backend
export interface StudentProfileRaw {
  id: number | string;
  userId: number | string;
  firstName: string;
  lastName: string;
  studentId: number | string | null;
  careerInterests: string | null;
  enrollmentYear: number;
  major: string;
  gpa: number | null;
  createdAt: string;
  updatedAt: string;
}

// Student Types (Frontend format)
export interface StudentProfile {
  user: User;
  gpa: number;
  creditsCompleted: number;
  totalCredits: number;
  term: string;
  interests: string;
  academicHistory: AcademicRecord[];
  plannedCourses: Course[];
}

// Raw Enrollment Response from backend (completed courses)
export interface EnrollmentResponseVO {
  id: number | string;
  studentId: number | string;
  course: {
    id: number | string;
    courseCode: string;
    courseName: string;
    credits?: number;
    [key: string]: any; // Other course fields
  };
  grade: string;
  gradePoint: number; // Grade point (e.g., 4 for A)
  semester: string; // "FALL" | "SPRING"
  year: number;
  status: string; // "COMPLETED"
  completedAt: string;
  createdAt: string;
  updatedAt: string;
}

// Frontend Academic Record format
export interface AcademicRecord {
  id: number | string;
  courseCode: string;
  courseTitle: string;
  term: string;
  grade: string;
}

// Recommendation Types
export interface RecommendationTag {
  type: 'GPA Booster' | 'Interest Match' | 'Advanced' | 'Core Requirement' | 'Popular';
  value: string;
}

// Raw Recommendation Response from backend
export interface RecommendationRaw {
  id: number | string | null;
  courseId: number | string;
  courseCode: string;
  courseName: string;
  description: string | null;
  credits: number | null;
  difficulty: string | null; // "INTERMEDIATE", "BEGINNER", "ADVANCED" or null
  matchScore: number;
  reason: string;
  status: string; // "PENDING", etc.
  allPrerequisitesMet: boolean | null;
  missingPrerequisites: any[] | null;
  prerequisiteChain: any[] | null;
  recommendedAt: string | null;
}

// Frontend Recommendation format
export interface Recommendation {
  id: number | string;
  course: Course;
  score: number;
  reason: string;
  tags?: RecommendationTag[];
  type: 'Degree Requirements' | 'Next Semester' | 'Popular';
}
