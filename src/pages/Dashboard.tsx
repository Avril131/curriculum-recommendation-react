import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircleIcon, ChartBarIcon, ArrowRightIcon, UserIcon, MagnifyingGlassIcon, ClipboardDocumentListIcon } from '@heroicons/react/24/solid';
import { ROUTES } from '@/utils/constants';
import { PageLayout } from '@/components/layout/PageLayout';
import { RecommendationCard } from '@/components/features/RecommendationCard';
import type { StudentProfile, Recommendation } from '@/types';
import { studentService } from '@/services/studentService';
import { recommendationService } from '@/services/recommendationService';
import { useToast } from '@/context/ToastContext';
import { storage } from '@/utils/storage';

export const Dashboard = () => {
  const { showToast } = useToast();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [topRecommendation, setTopRecommendation] = useState<Recommendation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const profileData = await studentService.getProfile();
        setStudent(profileData);
        
        // Get studentId from storage (the student record ID, not userId)
        const studentId = storage.getStudentId();
        if (!studentId) {
          throw new Error('Student ID not found');
        }
        
        // Get recommendations with limit
        const recommendationsData = await recommendationService.getRecommendations(studentId, undefined, 1);
        
        // Get the recommendation with the highest match percentage (score)
        const bestRec = recommendationsData.sort((a, b) => b.score - a.score)[0];
        if (bestRec) {
          setTopRecommendation(bestRec);
        }
      } catch (error: any) {
        console.error('Failed to fetch dashboard data:', error);
        const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load dashboard data';
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading || !student) {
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
        {/* Welcome Header */}
        <div className="mb-10 border-b border-gray-300 pb-6">
          <h1 className="text-4xl font-black text-neuBlack mb-2">Welcome back, {student.user?.name || 'Student'}.</h1>
          <p className="text-gray-600 text-lg">
            Master of Science in Information Systems | <span className="font-bold text-neuRed">{student.term || 'Current Term'}</span>
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
          {/* Credits Card */}
          <div className="bg-white p-8 shadow-sm border-l-4 border-neuBlack flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Credits Completed</p>
              <p className="text-5xl font-black text-neuBlack mt-2">
                {student.creditsCompleted} <span className="text-lg font-normal text-gray-400">/ {student.totalCredits}</span>
              </p>
            </div>
            <CheckCircleIcon className="h-12 w-12 text-gray-200" />
          </div>
          
          {/* GPA Card */}
          <div className="bg-white p-8 shadow-sm border-l-4 border-neuRed flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs font-bold uppercase tracking-widest">Current GPA</p>
              <p className="text-5xl font-black text-neuRed mt-2">{(student.gpa || 0).toFixed(1)}</p>
            </div>
            <ChartBarIcon className="h-12 w-12 text-red-100" />
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recommended Section (Left 2/3) */}
          <div className="lg:col-span-2">
            <div className="flex justify-between items-end mb-4">
              <h3 className="text-xl font-bold text-neuBlack uppercase tracking-wide border-b-2 border-neuRed inline-block pb-1">
                Recommended For You
              </h3>
              <Link to={ROUTES.RECOMMENDATIONS} className="neu-link text-sm cursor-pointer flex items-center">
                View All Recommendations <ArrowRightIcon className="h-4 w-4 ml-1" />
              </Link>
            </div>
            
            {/* Single Recommendation Card */}
            {topRecommendation && (
              <RecommendationCard 
                course={topRecommendation.course} 
                matchPercentage={topRecommendation.score} // Using score as match percentage
                matchReason={topRecommendation.reason}
                tags={topRecommendation.tags}
              />
            )}
          </div>

          {/* Quick Actions Sidebar (Right 1/3) */}
          <div className="lg:col-span-1">
            <div className="bg-neuBlack text-white p-8 h-full relative overflow-hidden">
              <div className="absolute -right-6 -bottom-6 text-gray-800 opacity-20">
                 {/* Icon placeholder */}
              </div>
              <h3 className="text-xl font-bold mb-6 uppercase tracking-wide border-b border-gray-700 pb-2">Quick Actions</h3>
              <ul className="space-y-4 relative z-10">
                <li>
                  <Link to={ROUTES.COURSES} className="w-full text-left py-3 px-4 bg-gray-800 hover:bg-neuRed transition rounded flex justify-between items-center">
                    <span className="font-bold">Browse Catalog</span>
                    <MagnifyingGlassIcon className="h-5 w-5" />
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.PROFILE} className="w-full text-left py-3 px-4 bg-gray-800 hover:bg-neuRed transition rounded flex justify-between items-center">
                    <span className="font-bold">My Profile</span>
                    <UserIcon className="h-5 w-5" />
                  </Link>
                </li>
                <li>
                  <Link to={ROUTES.RECOMMENDATIONS} className="w-full text-left py-3 px-4 bg-gray-800 hover:bg-neuRed transition rounded flex justify-between items-center">
                    <span className="font-bold">View Plan</span>
                    <ClipboardDocumentListIcon className="h-5 w-5" />
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  );
};
