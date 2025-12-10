import { useState, useEffect } from 'react';
import { StarIcon, ServerStackIcon, RocketLaunchIcon, ArrowRightIcon, PlusIcon, CheckIcon, LockClosedIcon } from '@heroicons/react/24/solid';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '@/utils/constants';
import type { Course, RecommendationTag } from '@/types';
import { studentService } from '@/services/studentService';
import { useToast } from '@/context/ToastContext';
import { storage } from '@/utils/storage';

interface RecommendationCardProps {
  course: Course;
  matchPercentage: number;
  matchReason: string;
  tags?: RecommendationTag[];
}

export const RecommendationCard = ({ course, matchPercentage, matchReason, tags }: RecommendationCardProps) => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [isPlanned, setIsPlanned] = useState(false);
  const [loading, setLoading] = useState(false);

  // Check initial status
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const profile = await studentService.getProfile();
        const inPlan = profile.plannedCourses.some(c => String(c.id) === String(course.id));
        setIsPlanned(inPlan);
      } catch (error) {
        console.error('Failed to check plan status:', error);
      }
    };
    checkStatus();
  }, [course.id]);

  const arePrerequisitesMet = !course.prerequisites || course.prerequisites.length === 0 || course.prerequisites.every(p => p.isCompleted);

  const handleAddToPlan = async (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click navigation
    if (isPlanned || loading) return;

    if (!arePrerequisitesMet) {
      showToast('Cannot add to plan: Prerequisites not met', 'error');
      return;
    }

    try {
      setLoading(true);
      const studentId = storage.getStudentId();
      if (!studentId) {
        throw new Error('Student ID not found');
      }
      await studentService.addToPlan(studentId, course);
      setIsPlanned(true);
      showToast('Added to plan', 'success');
    } catch (error: any) {
      console.error('Failed to add to plan:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to add to plan';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="bg-white shadow-md group cursor-pointer border border-gray-200 hover:border-neuRed transition duration-300 relative flex flex-col h-full" 
      onClick={() => navigate(ROUTES.COURSE_DETAIL.replace(':id', String(course.id)))}
    >
      <div className="p-8 flex-grow pb-4">
        <div className="flex justify-between items-start">
          <div className="w-full">
            <div className="flex justify-between w-full">
               <span className="bg-neuBlack text-white text-xs font-bold px-2 py-1 uppercase">{matchPercentage}% Match</span>
            </div>
            
            <h4 className="text-2xl font-bold text-neuBlack mt-3 group-hover:text-neuRed transition">
              {course.code} - {course.title}
            </h4>
            <div className="flex gap-4 mt-2 text-sm text-gray-600">
              <span className="flex items-center"><ServerStackIcon className="h-4 w-4 mr-1"/> {course.credits} Credits</span>
              <span className="flex items-center"><RocketLaunchIcon className="h-4 w-4 mr-1"/> {course.difficulty}</span>
            </div>
          </div>
        </div>
        
        <div className="mt-4">
          {tags && tags.length > 0 ? (
            <div className="flex flex-wrap gap-2 mb-3">
              {tags.map((tag, index) => (
                <span 
                  key={index} 
                  className={`text-xs font-bold px-2 py-1 rounded border ${
                    tag.type === 'GPA Booster' ? 'bg-green-50 text-green-700 border-green-200' :
                    tag.type === 'Interest Match' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                    tag.type === 'Advanced' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                    tag.type === 'Core Requirement' ? 'bg-red-50 text-neuRed border-red-200' :
                    'bg-gray-50 text-gray-700 border-gray-200'
                  }`}
                >
                  {tag.value}
                </span>
              ))}
            </div>
          ) : null}
          <p className="text-sm text-neuDark italic">
            "{matchReason}"
          </p>
        </div>
      </div>
      
      <div className="bg-gray-50 px-8 py-3 border-t border-gray-200 flex justify-between items-center mt-auto">
        <button 
          onClick={handleAddToPlan}
          disabled={isPlanned || loading || !arePrerequisitesMet}
          className={`text-xs font-bold uppercase flex items-center px-3 py-1.5 rounded transition border ${
            isPlanned 
              ? 'bg-green-50 text-green-600 border-green-200 cursor-default' 
              : !arePrerequisitesMet
                ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                : 'bg-white text-neuBlack border-gray-300 hover:border-neuRed hover:text-neuRed'
          }`}
          title={!arePrerequisitesMet ? "Prerequisites not met" : ""}
        >
          {loading ? (
            <span className="animate-spin h-3 w-3 border-2 border-current border-t-transparent rounded-full mr-1"></span>
          ) : isPlanned ? (
            <CheckIcon className="h-4 w-4 mr-1" />
          ) : !arePrerequisitesMet ? (
            <LockClosedIcon className="h-4 w-4 mr-1" />
          ) : (
            <PlusIcon className="h-4 w-4 mr-1" />
          )}
          {isPlanned ? 'Planned' : !arePrerequisitesMet ? 'Locked' : 'Add to Plan'}
        </button>

        <span className="text-neuRed font-bold text-sm uppercase flex items-center group-hover:underline">
          View Details <ArrowRightIcon className="h-4 w-4 ml-1"/>
        </span>
      </div>
    </div>
  );
};
