import api from '@/api/axios';
import type { StudentProfile, StudentProfileRaw, Course, User, EnrollmentResponseVO, AcademicRecord } from '@/types';
import { API_ENDPOINTS } from '@/utils/constants';
import { enrollmentService } from './enrollmentService';
import { storage } from '@/utils/storage';

// Helper to convert semester format (FALL -> Fall, SPRING -> Spring)
const normalizeSemester = (semester: string, year: number): string => {
  const season = semester.toUpperCase();
  if (season === 'FALL') {
    return `Fall ${year}`;
  } else if (season === 'SPRING') {
    return `Spring ${year}`;
  }
  return `${semester} ${year}`;
};

// Helper to convert EnrollmentResponseVO to AcademicRecord
const convertToAcademicRecord = (enrollment: EnrollmentResponseVO): AcademicRecord => {
  return {
    id: enrollment.id,
    courseCode: enrollment.course.courseCode,
    courseTitle: enrollment.course.courseName,
    term: normalizeSemester(enrollment.semester, enrollment.year),
    grade: enrollment.grade,
  };
};

// Helper to convert letter grade to grade points
const gradeToPoints = (grade: string): number => {
  const gradeUpper = grade.toUpperCase().trim();
  const gradeMap: Record<string, number> = {
    'A+': 4.0, 'A': 4.0, 'A-': 3.7,
    'B+': 3.3, 'B': 3.0, 'B-': 2.7,
    'C+': 2.3, 'C': 2.0, 'C-': 1.7,
    'D+': 1.3, 'D': 1.0, 'D-': 0.7,
    'F': 0.0,
  };
  return gradeMap[gradeUpper] || 0;
};

// Helper to map plan enrollment item to Course
const mapPlanItemToCourse = (planItem: any): Course => {
  const course = planItem?.course || {};
  const difficulty = (course.difficulty || '').toString().toLowerCase();
  const normalizedDifficulty =
    difficulty === 'beginner' || difficulty === 'introductory'
      ? 'Beginner'
      : difficulty === 'advanced'
        ? 'Advanced'
        : 'Intermediate';

  return {
    id: course.id ?? planItem.courseId ?? planItem.id,
    code: course.courseCode || course.code || '',
    title: course.courseName || course.title || '',
    description: course.description || '',
    credits: course.credits || 0,
    difficulty: normalizedDifficulty,
    semester: course.semester || planItem.semester || '',
    professor: course.instructor || course.professor || 'TBD',
    enrolled: course.currentEnrollment || 0,
    capacity: course.capacity || 0,
    careerTags: course.careerTags
      ? course.careerTags.split
        ? course.careerTags.split(',').map((t: string) => t.trim()).filter(Boolean)
        : Array.isArray(course.careerTags) ? course.careerTags : []
      : [],
  };
};

// Helper to calculate GPA from completed courses
const calculateGPA = (enrollments: EnrollmentResponseVO[]): number => {
  if (!enrollments || enrollments.length === 0) return 0;
  
  let totalGradePoints = 0;
  let totalCredits = 0;
  
  enrollments.forEach(enrollment => {
    // Get credits from course object
    const credits = enrollment.course?.credits || 0;
    if (credits === 0) return; // Skip courses with 0 credits
    
    // Use gradePoint from enrollment (e.g., 4 for A)
    const gradePoints = enrollment.gradePoint || gradeToPoints(enrollment.grade || 'F');
    
    totalGradePoints += gradePoints * credits;
    totalCredits += credits;
  });
  
  return totalCredits > 0 ? totalGradePoints / totalCredits : 0;
};

// Helper to normalize backend student profile response to frontend StudentProfile type
const normalizeStudentProfile = (rawProfile: StudentProfileRaw, user?: User): StudentProfile => {
  // Get user info from parameter or storage
  const userInfo: User = user || storage.getUser() || {
    id: rawProfile.userId,
    name: `${rawProfile.firstName} ${rawProfile.lastName}`,
    email: '', // Will be filled from auth if available
    role: 'student' as const,
  };

  // Calculate current term based on enrollment year
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  const yearsSinceEnrollment = currentYear - rawProfile.enrollmentYear;
  const isFall = currentMonth >= 8; // August or later
  const term = isFall ? `Fall ${currentYear}` : `Spring ${currentYear}`;

  return {
    user: {
      ...userInfo,
      id: rawProfile.userId,
      name: `${rawProfile.firstName} ${rawProfile.lastName}`,
    },
    gpa: rawProfile.gpa || 0,
    creditsCompleted: 0, // Will be calculated from academicHistory if available
    totalCredits: 32, // Default for MSIS program, can be updated
    term: term,
    interests: rawProfile.careerInterests || '',
    academicHistory: [], // Will be fetched separately if needed
    plannedCourses: [], // Will be fetched separately if needed
  };
};

export const studentService = {
  getProfile: async (studentId?: string | number): Promise<StudentProfile> => {
    // Use provided studentId or get from storage
    const id = studentId || storage.getStudentId();
    if (!id) {
      throw new Error('Student ID is required');
    }
    
    const response = await api.get<StudentProfileRaw>(API_ENDPOINTS.STUDENT(id));
    const rawProfile = response.data;
    const user = storage.getUser();
    
    // Store studentId (student record id) in storage if not already set
    // Note: rawProfile.id is the student record id, rawProfile.userId is the user id
    if (rawProfile.id && !storage.getStudentId()) {
      storage.setStudentId(rawProfile.id);
    }
    
    // Use student record id (rawProfile.id) for API calls, not userId
    const studentRecordId = rawProfile.id;
    
    // Try to get completed courses to calculate credits and GPA
    let creditsCompleted = 0;
    let academicHistory: AcademicRecord[] = [];
    let calculatedGPA = rawProfile.gpa || 0;
    let plannedCourses: Course[] = [];
    
    try {
      // Use enrollment API endpoint: GET /enrollments/student/{id}/completed-courses
      const enrollments = await enrollmentService.getCompletedEnrollments(studentRecordId);
      
      // Convert to AcademicRecord format
      academicHistory = enrollments.map(convertToAcademicRecord);
      
      // Calculate total credits from completed courses
      creditsCompleted = enrollments.reduce((sum: number, enrollment: EnrollmentResponseVO) => {
        return sum + (enrollment.course?.credits || 0);
      }, 0);
      
      // Calculate GPA from completed courses if not provided in profile
      if (!rawProfile.gpa && enrollments.length > 0) {
        calculatedGPA = calculateGPA(enrollments);
      }
    } catch (error) {
      // If completed courses fetch fails, use defaults
      console.warn('Failed to fetch completed courses:', error);
    }

    // Fetch study plan to get planned courses
    try {
      const planResponse = await api.get<any[]>(API_ENDPOINTS.PLAN(studentRecordId));
      const planItems = planResponse.data || [];
      plannedCourses = planItems.map(mapPlanItemToCourse);
    } catch (error) {
      console.warn('Failed to fetch plan:', error);
    }
    
    const normalized = normalizeStudentProfile(rawProfile, user);
    return {
      ...normalized,
      gpa: calculatedGPA,
      creditsCompleted,
      academicHistory,
      plannedCourses: plannedCourses.length > 0 ? plannedCourses : normalized.plannedCourses,
    };
  },
  
  updateProfile: async (studentId: string | number, data: Partial<StudentProfile> & { name?: string; interests?: string }): Promise<StudentProfile> => {
    // Backend requires firstName and lastName
    const storedUser = storage.getUser();
    const nameSource = data.name || storedUser?.name || '';
    const [firstNameRaw, ...rest] = nameSource.trim().split(/\s+/);
    const firstName = firstNameRaw || 'Student';
    const lastName = rest.join(' ') || firstName;

    const payload = {
      firstName,
      lastName,
      careerInterests: data.interests ?? '',
      major: 'Information Systems',
    };

    const response = await api.put<StudentProfile>(
      API_ENDPOINTS.UPDATE_STUDENT(studentId),
      payload
    );
    return response.data;
  },
  
  getCompletedCourses: async (studentId: string | number): Promise<EnrollmentResponseVO[]> => {
    // Use enrollment API endpoint: GET /enrollments/student/{id}/completed-courses
    return await enrollmentService.getCompletedEnrollments(studentId);
  },

  getPlan: async (studentId: string | number): Promise<Course[]> => {
    const response = await api.get<any[]>(API_ENDPOINTS.PLAN(studentId));
    const planItems = response.data || [];
    return planItems.map(mapPlanItemToCourse);
  },

  addToPlan: async (studentId: string | number, course: Course): Promise<StudentProfile> => {
    // Backend requires courseId, studentId, status, semester, year
    const parseSemester = (semester?: string): { semester: string; year: number } => {
      const now = new Date();
      const fallback = {
        semester: now.getMonth() >= 8 ? 'SPRING' : 'FALL',
        year: now.getMonth() >= 8 ? now.getFullYear() + 1 : now.getFullYear(),
      };
      if (!semester) return fallback;
      const match = semester.match(/(Fall|Spring)\s+(\d{4})/i);
      if (match) {
        return {
          semester: match[1].toUpperCase(),
          year: Number(match[2]),
        };
      }
      // If only season provided, use current/next year
      if (/Fall/i.test(semester)) {
        return { semester: 'FALL', year: now.getFullYear() };
      }
      if (/Spring/i.test(semester)) {
        return { semester: 'SPRING', year: now.getFullYear() };
      }
      return fallback;
    };

    const { semester, year } = parseSemester(course.semester);

    const response = await api.post<StudentProfile>(
      API_ENDPOINTS.ADD_TO_PLAN(studentId),
      {
        studentId,
        courseId: course.id,
        status: 'PLANNED',
        semester,
        year,
        course, // keep course object for compatibility if backend accepts it
      }
    );
    return response.data;
  },

  removeFromPlan: async (studentId: string | number, courseId: string | number): Promise<StudentProfile> => {
    const response = await api.delete<StudentProfile>(
      API_ENDPOINTS.REMOVE_FROM_PLAN(studentId, courseId)
    );
    return response.data;
  }
};
