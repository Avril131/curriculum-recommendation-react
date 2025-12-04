import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeftIcon, UserIcon, CalendarIcon, MapPinIcon, CheckIcon, PlusIcon, MinusIcon, LockClosedIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES } from '@/utils/constants';
import type { Course, PrerequisiteInfo } from '@/types';
import { courseService } from '@/services/courseService';
import { studentService } from '@/services/studentService';
import { useToast } from '@/context/ToastContext';

export function CourseDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const { showToast } = useToast();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlanned, setIsPlanned] = useState(false);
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
      } catch (error) {
        console.error('Failed to fetch course details:', error);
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
      if (isPlanned) {
        await studentService.removeFromPlan('1', course.id);
        setIsPlanned(false);
        showToast('Course removed from plan', 'success');
      } else {
        await studentService.addToPlan('1', course);
        setIsPlanned(true);
        showToast('Course added to plan', 'success');
      }
    } catch (error) {
      console.error('Failed to update plan:', error);
      showToast('Failed to update plan', 'error');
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
            <h1 className="text-3xl md:text-4xl font-black mb-2">{course.code}</h1>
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
                disabled={actionLoading || (!isPlanned && !arePrerequisitesMet)}
                className={`w-full py-4 mb-4 text-lg shadow-lg uppercase tracking-wider flex items-center justify-center gap-2 transition ${
                  isPlanned 
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300 font-bold' 
                    : !arePrerequisitesMet
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'neu-btn-primary'
                }`}
                title={!isPlanned && !arePrerequisitesMet ? "Prerequisites not met" : ""}
              >
                {actionLoading ? (
                  <span className="animate-spin h-5 w-5 border-2 border-current border-t-transparent rounded-full"></span>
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
              <button className="w-full bg-white border-2 border-gray-300 text-gray-600 font-bold py-3 hover:border-neuBlack hover:text-neuBlack transition uppercase tracking-wider text-sm">
                Mark as Completed
              </button>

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
