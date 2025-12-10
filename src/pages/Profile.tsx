import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageLayout } from '@/components/layout/PageLayout';
import { UserCircleIcon, TrashIcon, PencilIcon } from '@heroicons/react/24/solid';
import type { StudentProfile } from '@/types';
import { studentService } from '@/services/studentService';
import { courseService } from '@/services/courseService';
import { ROUTES } from '@/utils/constants';
import { useToast } from '@/context/ToastContext';
import { EditProfileModal } from '@/components/common/EditProfileModal';
import { storage } from '@/utils/storage';

export const Profile = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [student, setStudent] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const data = await studentService.getProfile();
        setStudent(data);
      } catch (error: any) {
        console.error('Failed to fetch profile:', error);
        const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to load profile';
        showToast(errorMessage, 'error');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, []);

  const handleUpdateProfile = async (data: { name: string; role: string; interests: string }) => {
    if (!student) return;
    try {
      // Optimistic update
      const updatedStudent = {
        ...student,
        user: { ...student.user, name: data.name, role: data.role as any },
        interests: data.interests
      };
      setStudent(updatedStudent);
      
      const studentId = storage.getStudentId();
      if (!studentId) {
        throw new Error('Student ID not found');
      }
      await studentService.updateProfile(studentId, { interests: data.interests });
      // @TODO: Also update user info via API if supported
      
      showToast('Profile updated successfully!', 'success');
    } catch (error: any) {
      console.error('Failed to update profile:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to update profile';
      showToast(errorMessage, 'error');
    }
  };

  const handleRemoveFromPlan = async (courseId: string | number) => {
    if (!student) return;
    try {
      const studentId = storage.getStudentId();
      if (!studentId) {
        throw new Error('Student ID not found');
      }
      await studentService.removeFromPlan(studentId, courseId);
      const plan = await studentService.getPlan(studentId);
      setStudent(prev => prev ? { ...prev, plannedCourses: plan } : prev);
      showToast('Course removed from plan', 'success');
    } catch (error: any) {
      console.error('Failed to remove course from plan:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to remove course from plan';
      showToast(errorMessage, 'error');
    }
  };

  if (loading || !student) {
    return (
      <PageLayout>
        <div className="container mx-auto p-6 md:p-12 max-w-6xl">
          <div className="loading-spinner mx-auto"></div>
        </div>
      </PageLayout>
    );
  }

  const interestsList = student.interests.split(',').map(i => i.trim()).filter(i => i);

  return (
    <PageLayout>
      <div className="container mx-auto p-6 md:p-12 max-w-6xl">
        <div className="flex justify-between items-center mb-8 border-b border-gray-300 pb-4">
          <h2 className="text-3xl font-black text-neuBlack uppercase">Student Profile</h2>
          {/* Save button removed as requested, direct update via modal */}
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Profile Info Card */}
          <div className="md:col-span-1">
            <div className="bg-white p-6 shadow-sm border-t-4 border-neuBlack relative group">
              <button 
                onClick={() => setIsModalOpen(true)}
                className="absolute top-4 right-4 text-gray-400 hover:text-neuRed transition"
                title="Edit Profile"
              >
                <PencilIcon className="h-5 w-5" />
              </button>

              <div className="text-center mb-6">
                <div 
                  className="w-24 h-24 bg-gray-200 rounded-full mx-auto flex items-center justify-center text-gray-400 text-4xl mb-4 cursor-pointer hover:opacity-80 transition"
                  onClick={() => setIsModalOpen(true)}
                >
                  <UserCircleIcon className="h-20 w-20 text-gray-400" />
                </div>
                <h3 className="text-xl font-bold">{student.user.name}</h3>
                <p className="text-neuRed font-bold">MSIS Student</p>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-gray-400 uppercase">Email</label>
                  <p className="font-bold text-neuBlack">{student.user.email}</p>
                </div>
                <div className="pt-4 border-t border-gray-100">
                  <label className="block text-xs font-bold text-gray-400 uppercase mb-2">Career Interests</label>
                  <div className="flex flex-wrap gap-2 mb-3">
                    {interestsList.length > 0 ? interestsList.map((interest, idx) => (
                      <span key={idx} className="bg-gray-100 text-neuDark text-xs font-bold px-2 py-1 rounded-full border border-gray-300">
                        {interest}
                      </span>
                    )) : (
                      <span className="text-sm text-gray-400 italic">No interests added yet.</span>
                    )}
                  </div>
                  <button 
                    onClick={() => setIsModalOpen(true)}
                    className="text-xs text-neuRed font-bold hover:underline mt-2"
                  >
                    Edit Interests
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Academic History & Plan */}
          <div className="md:col-span-2 space-y-8">
            {/* Academic History */}
            <div className="bg-white p-6 shadow-sm border-t-4 border-gray-200">
              <h3 className="font-bold text-lg mb-4 uppercase tracking-wide">Academic History</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b-2 border-neuBlack text-xs uppercase">
                      <th className="py-3 text-neuBlack font-black">Course</th>
                      <th className="py-3 text-neuBlack font-black">Term</th>
                      <th className="py-3 text-neuBlack font-black">Grade</th>
                      <th className="py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="text-sm">
                    {student.academicHistory.map((record) => (
                      <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-4 font-bold">{record.courseCode} - {record.courseTitle}</td>
                        <td className="py-4 text-gray-500">{record.term}</td>
                        <td className="py-4 font-bold text-neuBlack">{record.grade}</td>
                        <td className="py-4 text-right">
                          <button
                            className="neu-link text-xs"
                            onClick={async () => {
                              try {
                                const course = await courseService.getCourseByCode(record.courseCode);
                                navigate(ROUTES.COURSE_DETAIL.replace(':id', String(course.id)));
                              } catch (error: any) {
                                console.error('Failed to open course detail:', error);
                                const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Failed to open course detail';
                                showToast(errorMessage, 'error');
                              }
                            }}
                          >
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button className="mt-6 text-sm font-bold text-neuRed border border-neuRed px-4 py-2 hover:bg-neuRed hover:text-white transition uppercase">
                + Add Past Course
              </button>
            </div>

            {/* Next Semester Plan */}
            <div className="bg-white p-6 shadow-sm border-t-4 border-neuRed">
              <h3 className="font-bold text-lg mb-4 uppercase tracking-wide">Next Semester Plan</h3>
              {student.plannedCourses.length === 0 ? (
                <div className="text-center py-8 text-gray-500 bg-gray-50 border border-dashed border-gray-300 rounded">
                  <p className="text-sm mb-2">You haven't added any courses to your plan yet.</p>
                  <button 
                    onClick={() => navigate(ROUTES.RECOMMENDATIONS)}
                    className="neu-btn-outline py-1 px-4 text-xs mt-2"
                  >
                    Browse Recommendations
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {student.plannedCourses.map((course) => (
                    <div key={course.id} className="flex items-center justify-between border border-gray-200 p-4 rounded hover:shadow-md transition bg-white">
                      <div>
                        <h4 
                          className="font-bold text-neuBlack cursor-pointer hover:text-neuRed transition"
                          onClick={() => navigate(ROUTES.COURSE_DETAIL.replace(':id', String(course.id)))}
                        >
                          {course.code} - {course.title}
                        </h4>
                        <p className="text-xs text-gray-500 mt-1">{course.credits} Credits | {course.professor}</p>
                      </div>
                      <button 
                        onClick={() => handleRemoveFromPlan(course.id)}
                        className="text-gray-400 hover:text-red-600 transition p-2"
                        title="Remove from plan"
                      >
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                  <div className="flex justify-between items-center pt-4 border-t border-gray-100 mt-4">
                    <span className="font-bold text-gray-600 text-sm uppercase">Total Credits</span>
                    <span className="font-black text-xl text-neuBlack">
                      {student.plannedCourses.reduce((sum, course) => sum + course.credits, 0)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Edit Profile Modal */}
        <EditProfileModal 
          isOpen={isModalOpen} 
          onClose={() => setIsModalOpen(false)} 
          onSave={handleUpdateProfile}
          user={student.user}
          initialInterests={student.interests}
        />
      </div>
    </PageLayout>
  );
};
