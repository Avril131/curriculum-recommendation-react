import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftIcon, UserIcon, CalendarIcon, MapPinIcon, CheckIcon, PlusIcon, MinusIcon, LockClosedIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES, GRADE_OPTIONS, API_ENDPOINTS } from '@/utils/constants';
import type { Course, PrerequisiteInfo } from '@/types';
import { courseService } from '@/services/courseService';
import { studentService } from '@/services/studentService';
import { enrollmentService } from '@/services/enrollmentService';
import { useToast } from '@/context/ToastContext';
import { storage } from '@/utils/storage';
import api from '@/api/axios';

export function CourseDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlanned, setIsPlanned] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [planEntryId, setPlanEntryId] = useState<number | string | null>(null);
  const [completionEnrollmentId, setCompletionEnrollmentId] = useState<number | string | null>(null);
  const [existingGrade, setExistingGrade] = useState<string>('');
  const [selectedGrade, setSelectedGrade] = useState<string>('');
  const [submittingGrade, setSubmittingGrade] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    const fetchCourseAndStatus = async () => {
      if (!id) return;
      try {
        setLoading(true);
        const courseData = await courseService.getCourseById(id);
        setCourse(courseData);
        
        // Check if course is already in plan
        const profile = await studentService.getProfile();
        const inPlan = profile.plannedCourses.some(c => String(c.id) === String(id));
        setIsPlanned(inPlan);

        // Completed if it exists in academic history (match by course code or title)
        const completedRec = profile.academicHistory.find(
          rec =>
            rec.courseCode?.toLowerCase() === courseData.code.toLowerCase() ||
            rec.courseTitle?.toLowerCase() === courseData.title.toLowerCase()
        );
        if (completedRec) {
          setIsCompleted(true);
          setExistingGrade(completedRec.grade || '');
          setSelectedGrade(completedRec.grade || '');
        }

        // Find plan entry id for this course to allow grade submission
        const studentId = storage.getStudentId();
        if (studentId) {
          try {
            const planResponse = await api.get<any[]>(API_ENDPOINTS.PLAN(studentId));
            const planItems = planResponse.data || [];
            const match = planItems.find(
              (p: any) => String(p.course?.id || p.courseId) === String(id)
            );
            if (match) {
              setPlanEntryId(match.id);
            }
            // Also try to find completed enrollment id
            const completedEnrollments = await enrollmentService.getCompletedEnrollments(studentId);
            const completedMatch = completedEnrollments.find(
              (e: any) =>
                String(e.course?.id || e.courseId) === String(id)
            );
            if (completedMatch) {
              setCompletionEnrollmentId(completedMatch.id);
              if (completedMatch.grade) {
                setExistingGrade(completedMatch.grade);
                setSelectedGrade(completedMatch.grade);
              }
            }
          } catch (err) {
            console.warn('Failed to fetch plan for course detail:', err);
          }
        }
      } catch (error: any) {
        console.error('Failed to fetch course details:', error);
        const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load course details';
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchCourseAndStatus();
  }, [id]);

  const arePrerequisitesMet = !course?.prerequisites || course.prerequisites.length === 0 || course.prerequisites.every(p => p.isCompleted);

  const handleTogglePlan = async () => {
    if (!course || actionLoading) return;
    
    if (!isPlanned && !arePrerequisitesMet) {
      showToast('Cannot add to plan: Prerequisites not met', 'error');
      return;
    }

    try {
      setActionLoading(true);
      const studentId = storage.getStudentId();
      if (!studentId) {
        throw new Error('Student ID not found');
      }
      
      if (isPlanned) {
        await studentService.removeFromPlan(studentId, course.id);
        setIsPlanned(false);
        showToast('Course removed from plan', 'success');
      } else {
        await studentService.addToPlan(studentId, course);
        setIsPlanned(true);
        showToast('Course added to plan', 'success');
      }
    } catch (error: any) {
      console.error('Failed to update plan:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to update plan';
      showToast(errorMessage, 'error');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading || !course) {
    return (
      <PageLayout>
        <div className="container mx-auto p-6 md:p-12 max-w-7xl">
          <div className="loading-spinner mx-auto"></div>
        </div>
      </PageLayout>
    );
  }

  return (
    <PageLayout>
      <div className="container mx-auto p-6 md:p-12 max-w-7xl">
        <button 
          onClick={() => navigate(ROUTES.COURSES)} 
          className="text-gray-500 hover:text-neuRed mb-6 flex items-center gap-2 font-bold uppercase text-xs tracking-widest"
        >
          <ArrowLeftIcon className="h-4 w-4" /> Back to Catalog
        </button>

        <div className="bg-white border border-gray-200 shadow-md">
          {/* Header */}
          <div className="bg-neuBlack text-white p-8 md:p-10 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-neuRed rounded-full blur-3xl opacity-20 -mr-10 -mt-10"></div>
            <div className="flex flex-wrap items-center gap-3 mb-3">
              <h1 className="text-3xl md:text-4xl font-black">{course.code}</h1>
              {isCompleted && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 font-bold uppercase border border-green-200 rounded">
                  Completed
                </span>
              )}
              {!isCompleted && isPlanned && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 font-bold uppercase border border-blue-200 rounded">
                  Planned
                </span>
              )}
            </div>
            <h2 className="text-2xl font-light">{course.title}</h2>
            
            <div className="flex flex-wrap gap-6 mt-6 text-sm font-bold uppercase tracking-wide text-gray-300">
              <span className="flex items-center"><UserIcon className="h-4 w-4 mr-2 text-neuRed" /> {course.professor}</span>
              <span className="flex items-center"><CalendarIcon className="h-4 w-4 mr-2 text-neuRed" /> {course.semester}</span>
              {course.location && (
                <span className="flex items-center"><MapPinIcon className="h-4 w-4 mr-2 text-neuRed" /> {course.location}</span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3">
            {/* Main Info */}
            <div className="lg:col-span-2 p-8 md:p-10">
              <h3 className="text-neuBlack font-black uppercase tracking-wide mb-4 text-lg">Course Description</h3>
              <p className="text-gray-700 leading-loose mb-8">
                {course.description}
              </p>

              <h3 className="text-neuBlack font-black uppercase tracking-wide mb-4 text-lg">Learning Outcomes</h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <li className="flex items-center text-gray-700"><CheckIcon className="h-4 w-4 text-neuRed mr-3" /> Java Programming</li>
                <li className="flex items-center text-gray-700"><CheckIcon className="h-4 w-4 text-neuRed mr-3" /> Spring Boot</li>
                <li className="flex items-center text-gray-700"><CheckIcon className="h-4 w-4 text-neuRed mr-3" /> Database Design</li>
                <li className="flex items-center text-gray-700"><CheckIcon className="h-4 w-4 text-neuRed mr-3" /> API Development</li>
              </ul>
            </div>

            {/* Sidebar Action */}
            <div className="lg:col-span-1 bg-gray-50 p-8 md:p-10 border-l border-gray-200">
              <div className="mb-8">
                <span className="block text-xs font-bold text-gray-400 uppercase mb-1">Capacity</span>
                <div className="w-full bg-gray-200 h-2 rounded-full mb-2">
                  <div 
                    className="bg-neuRed h-2 rounded-full" 
                    style={{ width: `${(course.enrolled / course.capacity) * 100}%` }}
                  ></div>
                </div>
                <span className="text-sm font-bold text-neuBlack">{course.enrolled} / {course.capacity} Enrolled</span>
              </div>

              <button 
                onClick={handleTogglePlan}
                disabled={actionLoading || (!isPlanned && !arePrerequisitesMet) || isCompleted}
                className={`w-full py-4 mb-4 text-lg shadow-lg uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                  isCompleted
                    ? 'bg-green-100 text-green-700 cursor-not-allowed'
                    : isPlanned 
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold' 
                      : !arePrerequisitesMet
                        ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        : 'neu-btn-primary'
                }`}
                title={
                  isCompleted
                    ? 'Course already completed'
                    : !isPlanned && !arePrerequisitesMet
                      ? 'Prerequisites not met'
                      : ''
                }
              >
                {actionLoading ? (
                  <span className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full"></span>
                ) : isCompleted ? (
                  <>
                    <CheckIcon className="h-5 w-5" /> Completed
                  </>
                ) : isPlanned ? (
                  <>
                    <MinusIcon className="h-5 w-5" /> Remove from Plan
                  </>
                ) : !arePrerequisitesMet ? (
                  <>
                    <LockClosedIcon className="h-5 w-5" /> Locked
                  </>
                ) : (
                  <>
                    <PlusIcon className="h-5 w-5" /> Add to Plan
                  </>
                )}
              </button>

              {(planEntryId || completionEnrollmentId) && (
                <div className="w-full mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">
                    {isCompleted ? 'Update Grade' : 'Upload Grade'}
                  </label>
                  <div className="flex items-center gap-3">
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="flex-1 text-sm border border-gray-300 rounded px-3 py-2 focus:ring-neuRed focus:border-neuRed"
                      disabled={submittingGrade}
                    >
                      <option value="">Select Grade</option>
                      {GRADE_OPTIONS.map(g => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                    <button
                      onClick={async () => {
                        if (!selectedGrade || (!planEntryId && !completionEnrollmentId)) return;
                        try {
                          setSubmittingGrade(true);
                      const studentId = storage.getStudentId();
                          const targetId = completionEnrollmentId || planEntryId;
                          await api.put(API_ENDPOINTS.COMPLETE_ENROLLMENT(targetId!), {
                        grade: selectedGrade,
                        studentId,
                        courseId: course.id,
                      });
                      setIsCompleted(true);
                      setIsPlanned(false);
                          setExistingGrade(selectedGrade);
                      showToast('Grade submitted, course marked completed', 'success');
                        } catch (error: any) {
                          console.error('Failed to submit grade:', error);
                          const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to submit grade';
                          showToast(errorMessage, 'error');
                        } finally {
                          setSubmittingGrade(false);
                        }
                      }}
                      disabled={submittingGrade || !selectedGrade}
                      className="neu-btn-primary px-4 py-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {submittingGrade ? 'Submitting...' : isCompleted ? 'Update Grade' : 'Submit Grade'}
                    </button>
                  </div>
                  <p className="text-xs text-gray-400 mt-1">
                    {isCompleted ? `Current grade: ${existingGrade || 'N/A'}` : 'Only for courses you have already taken.'}
                  </p>
                </div>
              )}

              <div className="mt-8 pt-8 border-t border-gray-200">
                <h4 className="font-bold text-neuBlack uppercase text-sm mb-4">Prerequisites</h4>
                {course.prerequisites && course.prerequisites.length > 0 ? (
                  <div className="space-y-3">
                    {course.prerequisites.map((prereq, index) => (
                      <div 
                        key={index} 
                        className={`flex items-center p-3 border rounded-lg cursor-pointer hover:shadow-sm transition ${
                          prereq.isCompleted ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                        }`}
                        onClick={() => navigate(ROUTES.COURSE_DETAIL.replace(':id', String(prereq.courseId)))}
                      >
                        {prereq.isCompleted ? (
                          <CheckCircleIcon className="h-5 w-5 text-green-500 mr-3 flex-shrink-0" />
                        ) : (
                          <LockClosedIcon className="h-5 w-5 text-gray-400 mr-3 flex-shrink-0" />
                        )}
                        <div>
                          <p className="text-sm font-bold text-neuBlack">{prereq.courseCode}</p>
                          <p className="text-xs text-gray-500 truncate max-w-[150px]">{prereq.courseTitle}</p>
                        </div>
                        {prereq.isCompleted && (
                          <span className="ml-auto text-xs font-bold text-green-600 uppercase tracking-wider">Completed</span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 italic text-sm">
                    No prerequisites required for this course.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
