import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES, PAGINATION } from '@/utils/constants';
import { RecommendationCard } from '@/components/features/RecommendationCard';
import type { Recommendation, StudentProfile } from '@/types';
import { recommendationService } from '@/services/recommendationService';
import { studentService } from '@/services/studentService';
import { useToast } from '@/context/ToastContext';
import { storage } from '@/utils/storage';

export function Recommendations() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState<'Degree Requirements' | 'Next Semester' | 'Popular'>('Degree Requirements');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const profilePromise = studentService.getProfile();
        const [profileData] = await Promise.all([profilePromise]);
        setStudent(profileData);
        
        // Get studentId from storage (student record id, not userId)
        const studentId = storage.getStudentId() || undefined;
        const limit = PAGINATION.DEFAULT_PAGE_SIZE;
        
        let recsPromise: Promise<Recommendation[]>;
        switch (activeTab) {
          case 'Degree Requirements':
            if (!studentId) {
              throw new Error('Student ID is required for degree requirements');
            }
            recsPromise = recommendationService.getRequirementsRecommendations(studentId, limit);
            break;
          case 'Next Semester':
            recsPromise = recommendationService.getNextSemesterRecommendations(studentId, limit);
            break;
          case 'Popular':
            recsPromise = recommendationService.getPopularRecommendations(studentId, limit);
            break;
          default:
            recsPromise = recommendationService.getRecommendations(studentId);
        }
        
        const recsData = await recsPromise;
        setRecommendations(recsData);
      } catch (error: any) {
        console.error('Failed to fetch data:', error);
        const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load recommendations';
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  return (
    <PageLayout>
      <div className="container mx-auto p-6 md:p-12 max-w-7xl">
        <div className="mb-8">
          <h2 className="text-3xl font-black text-neuBlack uppercase">Personalized Recommendations</h2>
          <p className="text-gray-500 mt-2">
            Based on your profile {student && (
              <>
                (GPA: <span className="font-bold text-neuBlack">{student.gpa.toFixed(2)}</span>)
              </>
            )} and Career Interests{student && (
              <>
                : <span className="font-bold text-neuBlack">{student.interests}</span>
              </>
            )}.
            <Link 
              to={ROUTES.PROFILE} 
              className="text-neuRed font-bold hover:underline ml-2 uppercase text-xs tracking-wider"
            >
              Edit Profile
            </Link>
          </p>
        </div>

        <div className="flex border-b-2 border-gray-200 mb-8 overflow-x-auto">
          {['Degree Requirements', 'Next Semester', 'Popular'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`px-6 py-3 text-sm uppercase tracking-wider whitespace-nowrap transition border-b-4 font-bold ${
                activeTab === tab 
                  ? 'border-neuRed text-neuBlack' 
                  : 'border-transparent text-gray-500 hover:text-neuRed'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <div className="loading-spinner h-16 w-16"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recommendations.length === 0 ? (
              <div className="col-span-3 text-center py-12 text-gray-500">
                No recommendations available for this category.
              </div>
            ) : (
              recommendations.map((rec) => (
                <RecommendationCard 
                  key={rec.id}
                  course={rec.course}
                  matchPercentage={rec.score}
                  matchReason={rec.reason}
                  tags={rec.tags}
                />
              ))
            )}
          </div>
        )}
      </div>
    </PageLayout>
  );
}
