import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, UserIcon, ClockIcon, SignalIcon, XMarkIcon, ChevronDownIcon, ChevronUpIcon } from '@heroicons/react/24/outline';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES } from '@/utils/constants';
import type { Course } from '@/types';
import { courseService } from '@/services/courseService';
import { studentService } from '@/services/studentService';
import { enrollmentService } from '@/services/enrollmentService';
import { useToast } from '@/context/ToastContext';
import { CAREER_TAGS_BY_CATEGORY } from '@/utils/careerTags';
import { debounce } from '@/utils/helpers';
import { storage } from '@/utils/storage';

// Generate semesters based on current date
const generateSemesters = (): string[] => {
  const semesters = [];
  const currentYear = new Date().getFullYear();
  const currentMonth = new Date().getMonth();
  
  // Determine current semester
  const isFall = currentMonth >= 8; // August (month 8) or later
  const startYear = currentYear;
  
  // Generate Fall and Spring for current and next year
  if (isFall) {
    semesters.push(`Fall ${startYear}`, `Spring ${startYear + 1}`, `Fall ${startYear + 1}`, `Spring ${startYear + 2}`);
  } else {
    semesters.push(`Spring ${startYear}`, `Fall ${startYear}`, `Spring ${startYear + 1}`, `Fall ${startYear + 1}`);
  }
  
  return semesters;
};

// Course List Component (separated for performance)
const CourseList = ({
  courses,
  loading,
  navigate,
  plannedIds,
  enrolledIds,
}: {
  courses: Course[];
  loading: boolean;
  navigate: any;
  plannedIds: Set<string>;
  enrolledIds: Set<string>;
}) => {
  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="loading-spinner h-16 w-16"></div>
      </div>
    );
  }

  if (courses.length === 0) {
    return (
      <div className="bg-white p-12 text-center border border-gray-200">
        <p className="text-gray-500 text-lg mb-2">No courses found</p>
        <p className="text-gray-400 text-sm">Try adjusting your filters or search terms</p>
      </div>
    );
  }

  return (
    <>
      {courses.map((course) => (
        <div key={course.id} className="bg-white p-6 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between group">
          <div className="flex-grow">
            <div className="flex items-center gap-3 mb-2 flex-wrap">
              <h3 
                className="text-xl font-bold text-neuBlack group-hover:text-neuRed transition cursor-pointer"
                onClick={() => navigate(ROUTES.COURSE_DETAIL.replace(':id', String(course.id)))}
              >
                {course.code} - {course.title}
              </h3>
              {course.isCore && (
                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 font-bold uppercase">Core</span>
              )}
              {course.isRecommended && (
                <span className="text-xs bg-neuBlack text-white px-2 py-1 font-bold uppercase">Recommended</span>
              )}
              {enrolledIds.has(String(course.id)) && (
                <span className="text-xs bg-green-100 text-green-700 px-2 py-1 font-bold uppercase border border-green-200">Enrolled</span>
              )}
              {!enrolledIds.has(String(course.id)) && plannedIds.has(String(course.id)) && (
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 font-bold uppercase border border-blue-200">Planned</span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{course.description}</p>
            <div className="flex gap-6 text-xs font-bold text-gray-500 uppercase tracking-wider flex-wrap">
              <span className="flex items-center"><ClockIcon className="h-4 w-4 mr-1" /> {course.credits} Credits</span>
              <span className="flex items-center"><UserIcon className="h-4 w-4 mr-1" /> {course.professor}</span>
              <span className="flex items-center"><SignalIcon className="h-4 w-4 mr-1" /> {course.difficulty}</span>
            </div>
            {course.careerTags && course.careerTags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {course.careerTags.slice(0, 5).map((tag, idx) => (
                  <span key={idx} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {tag}
                  </span>
                ))}
                {course.careerTags.length > 5 && (
                  <span className="text-xs text-gray-400 px-2 py-1">+{course.careerTags.length - 5} more</span>
                )}
              </div>
            )}
          </div>
          <div className="mt-4 md:mt-0 md:pl-6 md:border-l border-gray-100 flex flex-col justify-center items-end min-w-[150px]">
            <div className="text-right mb-3">
              <span className="block text-2xl font-bold text-neuBlack">
                {course.enrolled}<span className="text-sm text-gray-400 font-normal">/{course.capacity}</span>
              </span>
              <span className="text-xs text-gray-400 uppercase">Enrolled</span>
            </div>
            <button 
              onClick={() => navigate(ROUTES.COURSE_DETAIL.replace(':id', String(course.id)))} 
              className="neu-btn-outline py-1 px-4 text-sm w-full"
            >
              Details
            </button>
          </div>
        </div>
      ))}
    </>
  );
};

export function Courses() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [allCourses, setAllCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [plannedIds, setPlannedIds] = useState<Set<string>>(new Set());
  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(new Set());
  
  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSemesters, setSelectedSemesters] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [expandedTagCategories, setExpandedTagCategories] = useState<Set<string>>(new Set());
  
  // Throttle state
  const lastFetchTime = useRef<number>(0);
  const throttleDelay = 300; // 300ms throttle

  // Initial load - fetch all courses
  useEffect(() => {
    const fetchAllCourses = async () => {
      try {
        setLoading(true);
        const data = await courseService.getCourses();
        setAllCourses(data);
      } catch (error: any) {
        console.error('Failed to fetch courses:', error);
        const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load courses';
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    const fetchStatuses = async () => {
      try {
        const studentId = storage.getStudentId();
        if (!studentId) return;
        const [plan, currentEnrollments] = await Promise.all([
          studentService.getPlan(studentId),
          enrollmentService.getCurrentSemester(studentId).catch(() => [] as any[]),
        ]);
        setPlannedIds(new Set(plan.map(c => String(c.id))));
        setEnrolledIds(new Set(currentEnrollments.map((e: any) => String(e.course?.id || e.courseId))));
      } catch (error) {
        console.warn('Failed to fetch plan/enrollments:', error);
      }
    };

    fetchAllCourses();
    fetchStatuses();
  }, [showToast]);

  // Throttled fetch function for API calls
  const throttledFetch = useCallback(async (query: string) => {
    const now = Date.now();
    if (now - lastFetchTime.current < throttleDelay) {
      return;
    }
    lastFetchTime.current = now;

    try {
      setLoading(true);
      let data: Course[] = [];

      // If search query exists, use search API
      if (query.trim()) {
        data = await courseService.searchCourses(query.trim());
      }
      // Otherwise, get all courses (only if we don't have them cached)
      else {
        if (allCourses.length === 0) {
          data = await courseService.getCourses();
        } else {
          // Use cached courses, no API call needed
          return;
        }
      }

      setAllCourses(data);
    } catch (error: any) {
      console.error('Failed to fetch courses:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load courses';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  }, [allCourses.length, showToast]);

  // Debounced search function
  const debouncedFetch = useMemo(
    () => debounce((query: string) => {
      throttledFetch(query);
    }, 500),
    [throttledFetch]
  );

  // Handle API-based filter changes (search) with debounce
  useEffect(() => {
    if (searchQuery.trim()) {
      debouncedFetch(searchQuery);
    } else if (allCourses.length === 0) {
      // Only fetch if we don't have courses yet
      throttledFetch('');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery]);

  // Helper to check if a course semester is next semester or future (exclude current semester)
  const isNextOrFutureSemester = useCallback((courseSemester: string): boolean => {
    if (!courseSemester) return true; // Include if no semester specified
    
    // If semester is flexible (Fall/Spring), include it
    if (courseSemester === 'Fall/Spring' || courseSemester.includes('/')) {
      return true;
    }
    
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth();
    const isFall = currentMonth >= 8; // August or later
    
    // Parse course semester (e.g., "Fall 2025" or "Spring 2026")
    const parts = courseSemester.split(' ');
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
      // Course is Fall, but we're looking for Spring or later
      return year > nextSemesterYear || (year === nextSemesterYear);
    } else if (season === 'Spring' && nextSemesterSeason === 'Fall') {
      // Course is Spring, but we're looking for Fall or later
      return year >= nextSemesterYear;
    }
    
    // If year is greater than next semester year, include it
    return year > nextSemesterYear;
  }, []);

  // Client-side filtering for semester and tags
  const filteredCourses = useMemo(() => {
    let filtered = [...allCourses];

    // Filter out past and current semesters - only show next semester and future semesters
    filtered = filtered.filter(course => {
      const courseSemester = course.semester || '';
      // If semester is empty or "Fall/Spring", include it (assume it's available)
      if (!courseSemester || courseSemester === 'Fall/Spring' || courseSemester.includes('/')) {
        return true;
      }
      return isNextOrFutureSemester(courseSemester);
    });

    // Filter by selected semesters
    if (selectedSemesters.length > 0) {
      filtered = filtered.filter(course => {
        const courseSemester = course.semester || '';
        return selectedSemesters.some(sem => 
          courseSemester.includes(sem.split(' ')[0]) // Match "Fall" or "Spring"
        );
      });
    }

    // Filter by tags (exact match or contains)
    if (selectedTags.length > 0) {
      filtered = filtered.filter(course => {
        const courseTags = course.careerTags || [];
        return selectedTags.some(tag => 
          courseTags.some(ct => {
            const ctLower = ct.toLowerCase();
            const tagLower = tag.toLowerCase();
            // Match exact or if course tag contains the selected tag
            return ctLower === tagLower || ctLower.includes(tagLower);
          })
        );
      });
    }

    return filtered;
  }, [allCourses, selectedSemesters, selectedTags, isNextOrFutureSemester]);

  const semesters = useMemo(() => generateSemesters(), []);

  const handleSemesterToggle = (semester: string) => {
    setSelectedSemesters(prev => {
      if (prev.includes(semester)) {
        return prev.filter(s => s !== semester);
      } else {
        return [...prev, semester];
      }
    });
  };

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev => {
      if (prev.includes(tag)) {
        return prev.filter(t => t !== tag);
      } else {
        return [...prev, tag];
      }
    });
  };

  const toggleTagCategory = (category: string) => {
    setExpandedTagCategories(prev => {
      const newSet = new Set(prev);
      if (newSet.has(category)) {
        newSet.delete(category);
      } else {
        newSet.add(category);
      }
      return newSet;
    });
  };

  const handleClearFilters = () => {
    setSearchQuery('');
    setSelectedSemesters([]);
    setSelectedTags([]);
  };

  const hasActiveFilters = searchQuery.trim() !== '' || selectedSemesters.length > 0 || selectedTags.length > 0;

  return (
    <PageLayout>
      <div className="container mx-auto p-6 md:p-12 max-w-7xl">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-neuBlack uppercase">Course Catalog</h2>
          <p className="text-gray-500">Search and browse available courses.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white shadow-sm border border-gray-200 sticky top-24 flex flex-col" style={{ height: 'calc(100vh - 8rem)' }}>
              {/* Fixed Filters Title */}
              <div className="p-6 border-b border-gray-200 bg-white sticky top-0 z-10">
                <h3 className="font-bold text-lg uppercase">Filters</h3>
              </div>
              
              {/* Scrollable Filters Content */}
              <div className="p-6 flex-1 overflow-y-auto">
                {/* Search */}
                <div className="mb-6">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Search</label>
                  <div className="relative">
                    <input 
                      type="text" 
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full border border-gray-300 p-2 pl-8 pr-8 text-sm focus:border-neuRed focus:outline-none" 
                      placeholder="Search courses..." 
                    />
                    <MagnifyingGlassIcon className="h-4 w-4 absolute left-2.5 top-2.5 text-gray-400" />
                    {searchQuery && (
                      <button
                        onClick={() => setSearchQuery('')}
                        className="absolute right-2 top-2 text-gray-400 hover:text-gray-600"
                      >
                        <XMarkIcon className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>

                {/* Semester Filter */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Semester</label>
                  <div className="space-y-2">
                    {semesters.map((semester) => (
                      <label key={semester} className="flex items-center text-sm cursor-pointer">
                        <input 
                          type="checkbox" 
                          checked={selectedSemesters.includes(semester)}
                          onChange={() => handleSemesterToggle(semester)}
                          className="mr-2 accent-neuRed cursor-pointer" 
                        />
                        {semester}
                      </label>
                    ))}
                  </div>
                </div>

                {/* Career Tags Filter */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Career Tags</label>
                  <div className="space-y-2">
                    {CAREER_TAGS_BY_CATEGORY.map(({ category, tags }) => {
                      const isExpanded = expandedTagCategories.has(category);
                      const hasSelectedTags = tags.some(tag => selectedTags.includes(tag));
                      
                      return (
                        <div key={category} className="border-b border-gray-100 pb-2">
                          <button
                            onClick={() => toggleTagCategory(category)}
                            className="w-full flex items-center justify-between text-xs font-bold text-gray-700 hover:text-neuRed py-1"
                          >
                            <span>{category}</span>
                            {isExpanded ? (
                              <ChevronUpIcon className="h-4 w-4" />
                            ) : (
                              <ChevronDownIcon className="h-4 w-4" />
                            )}
                          </button>
                          {isExpanded && (
                            <div className="mt-2 space-y-1 pl-2">
                              {tags.map((tag) => (
                                <label key={tag} className="flex items-center text-xs cursor-pointer">
                                  <input 
                                    type="checkbox" 
                                    checked={selectedTags.includes(tag)}
                                    onChange={() => handleTagToggle(tag)}
                                    className="mr-2 accent-neuRed cursor-pointer" 
                                  />
                                  <span className={hasSelectedTags && selectedTags.includes(tag) ? 'font-bold text-neuRed' : ''}>
                                    {tag}
                                  </span>
                                </label>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Clear button fixed at bottom */}
              {hasActiveFilters && (
                <div className="p-6 border-t border-gray-200 bg-white">
                  <button 
                    onClick={handleClearFilters}
                    className="w-full neu-btn-outline py-2 text-sm"
                  >
                    Clear All Filters
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Course List */}
          <div className="lg:w-3/4 space-y-4">
            {hasActiveFilters && (
              <div className="bg-blue-50 border border-blue-200 p-4 rounded mb-4">
                <div className="text-sm text-blue-800">
                  Showing {filteredCourses.length} course{filteredCourses.length !== 1 ? 's' : ''}
                  {searchQuery && ` matching "${searchQuery}"`}
                  {selectedSemesters.length > 0 && ` • Semester: ${selectedSemesters.join(', ')}`}
                  {selectedTags.length > 0 && ` • Tags: ${selectedTags.length} selected`}
                </div>
              </div>
            )}
            
            <CourseList
              courses={filteredCourses}
              loading={loading}
              navigate={navigate}
              plannedIds={plannedIds}
              enrolledIds={enrolledIds}
            />
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
