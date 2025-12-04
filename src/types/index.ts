// User & Auth Types
export interface User {
  id: number | string;
  name: string;
  email: string;
  role: 'student' | 'admin';
  nuid?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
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

// Course Types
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
  
  // Prerequisite fields
  prerequisites?: PrerequisiteInfo[];        // Simple list for display
  prerequisitesComplex?: PrerequisiteGroup[]; // Complex logic
  prerequisiteIds?: (number | string)[];      // IDs only
  
  matchPercentage?: number;
  matchReason?: string;
}

// Student Types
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

export interface Recommendation {
  id: number | string;
  course: Course;
  score: number;
  reason: string;
  tags?: RecommendationTag[];
  type: 'Degree Requirements' | 'Next Semester' | 'Popular';
}
