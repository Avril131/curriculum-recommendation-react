import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { UserCircleIcon } from '@heroicons/react/24/solid';
import { ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { ROUTES } from '@/utils/constants';
import { studentService } from '@/services/studentService';
import type { User } from '@/types';

export const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const profile = await studentService.getProfile();
        setUser(profile.user);
      } catch (error) {
        console.error('Failed to fetch user for navbar:', error);
      }
    };
    fetchUser();
  }, []);

  // Hide navbar on auth pages
  if (location.pathname === ROUTES.LOGIN || location.pathname === ROUTES.REGISTER) {
    return null;
  }

  const handleLogout = () => {
    // @TODO: Implement logout logic
    navigate(ROUTES.LOGIN);
  };

  const getLinkClass = (path: string) => {
    const baseClass = "nav-item transition uppercase tracking-wider font-bold text-sm";
    return location.pathname === path 
      ? `${baseClass} text-neuRed` 
      : `${baseClass} hover:text-neuRed`;
  };

  return (
    <nav className="bg-neuBlack text-white h-16 flex items-center justify-between px-4 md:px-8 fixed w-full top-0 left-0 z-50 shadow-md">
      {/* Logo Section */}
      <div className="flex items-center gap-4 cursor-pointer" onClick={() => navigate(ROUTES.DASHBOARD)}>
        <div className="flex items-center gap-2">
          <div className="bg-neuRed w-10 h-10 flex items-center justify-center rounded-full font-bold text-2xl font-serif text-white">
            N
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg leading-none tracking-wide uppercase">Northeastern</span>
            <span className="text-xs text-gray-400 tracking-widest uppercase">University</span>
          </div>
        </div>
        <div className="h-8 w-px bg-gray-700 mx-2 hidden md:block"></div>
        <span className="font-light text-lg tracking-wide hidden md:block">MSIS Recommendation System</span>
      </div>

      {/* Navigation Links */}
      <div className="hidden md:flex items-center gap-8">
        <Link to={ROUTES.DASHBOARD} className={getLinkClass(ROUTES.DASHBOARD)}>Dashboard</Link>
        <Link to={ROUTES.COURSES} className={getLinkClass(ROUTES.COURSES)}>Courses</Link>
        <Link to={ROUTES.RECOMMENDATIONS} className={getLinkClass(ROUTES.RECOMMENDATIONS)}>Recommendations</Link>
      </div>

      {/* User Actions */}
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-2 text-right hidden sm:block">
          <span className="block text-xs text-gray-400 uppercase">Logged in as</span>
          <span className="block text-sm font-bold">{user?.name || 'Student'}</span>
        </div>
        
        <Link to={ROUTES.PROFILE} className={`transition ${location.pathname === ROUTES.PROFILE ? 'text-neuRed' : 'text-white hover:text-neuRed'}`}>
          <UserCircleIcon className="h-8 w-8" />
        </Link>
        
        <button 
          onClick={handleLogout} 
          className="text-gray-400 hover:text-white transition" 
          title="Logout"
        >
          <ArrowRightOnRectangleIcon className="h-6 w-6" />
        </button>
      </div>
    </nav>
  );
};
