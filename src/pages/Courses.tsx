import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, UserIcon, ClockIcon, SignalIcon } from '@heroicons/react/24/outline';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES } from '@/utils/constants';
import type { Course } from '@/types';
import { courseService } from '@/services/courseService';

export function Courses() {
  const navigate = useNavigate();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCourses = async () => {
      try {
        setLoading(true);
        const data = await courseService.getCourses();
        setCourses(data);
      } catch (error) {
        console.error('Failed to fetch courses:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCourses();
  }, []);

  if (loading) {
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
        <div className="mb-8">
          <h2 className="text-3xl font-black text-neuBlack uppercase">Course Catalog</h2>
          <p className="text-gray-500">Search and browse available courses for Fall 2025.</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-1/4">
            <div className="bg-white p-6 shadow-sm border border-gray-200 sticky top-24">
              <h3 className="font-bold text-lg mb-4 uppercase border-b border-gray-200 pb-2">Filters</h3>
              
              <div className="mb-6">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Search</label>
                <div className="relative">
                  <input 
                    type="text" 
                    className="w-full border border-gray-300 p-2 pl-8 text-sm focus:border-neuRed focus:outline-none" 
                    placeholder="Keywords..." 
                  />
                  <MagnifyingGlassIcon className="h-4 w-4 absolute left-2.5 top-2.5 text-gray-400" />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Semester</label>
                <select className="w-full border border-gray-300 p-2 text-sm bg-white">
                  <option>Fall 2025</option>
                </select>
              </div>

              <div className="mb-4">
                <label className="block text-xs font-bold text-gray-500 uppercase mb-2">Difficulty</label>
                <div className="space-y-2">
                  <label className="flex items-center text-sm">
                    <input type="checkbox" className="mr-2 accent-neuRed" /> Beginner
                  </label>
                  <label className="flex items-center text-sm">
                    <input type="checkbox" className="mr-2 accent-neuRed" /> Intermediate
                  </label>
                  <label className="flex items-center text-sm">
                    <input type="checkbox" className="mr-2 accent-neuRed" /> Advanced
                  </label>
                </div>
              </div>

              <button className="w-full neu-btn-primary py-2 text-sm mt-4">Apply Filters</button>
            </div>
          </div>

          {/* Course List */}
          <div className="lg:w-3/4 space-y-4">
            {courses.map((course) => (
              <div key={course.id} className="bg-white p-6 border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col md:flex-row justify-between group">
                <div className="flex-grow">
                  <div className="flex items-center gap-3 mb-2">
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
                  </div>
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex gap-6 text-xs font-bold text-gray-500 uppercase tracking-wider">
                    <span className="flex items-center"><ClockIcon className="h-4 w-4 mr-1" /> {course.credits} Credits</span>
                    <span className="flex items-center"><UserIcon className="h-4 w-4 mr-1" /> {course.professor}</span>
                    <span className="flex items-center"><SignalIcon className="h-4 w-4 mr-1" /> {course.difficulty}</span>
                  </div>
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
          </div>
        </div>
      </div>
    </PageLayout>
  );
}
