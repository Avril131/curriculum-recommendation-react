import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { ROUTES } from '@/utils/constants';
import { RecommendationCard } from '@/components/features/RecommendationCard';
import type { Recommendation, StudentProfile } from '@/types';
import { recommendationService } from '@/services/recommendationService';
import { studentService } from '@/services/studentService';

export function Recommendations() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'Degree Requirements' | 'Next Semester' | 'Popular'>('Degree Requirements');
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        const profilePromise = studentService.getProfile();
        
        let recsPromise: Promise<Recommendation[]>;
        switch (activeTab) {
          case 'Degree Requirements':
            recsPromise = recommendationService.getRequirementsRecommendations('1');
            break;
          case 'Next Semester':
            recsPromise = recommendationService.getNextSemesterRecommendations();
            break;
          case 'Popular':
            recsPromise = recommendationService.getPopularRecommendations();
            break;
          default:
            recsPromise = recommendationService.getRecommendations();
        }
        
        const [profileData, recsData] = await Promise.all([profilePromise, recsPromise]);
        
        setStudent(profileData);
        setRecommendations(recsData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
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
