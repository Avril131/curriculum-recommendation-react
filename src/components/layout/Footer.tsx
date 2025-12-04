import { ROUTES } from '@/utils/constants';

export const Footer = () => {
  return (
    <footer className="bg-neuBlack text-white py-12 mt-auto relative z-10">
      <div className="container mx-auto px-6 max-w-7xl text-center md:text-left">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="mb-6 md:mb-0">
            <h3 className="text-2xl font-serif font-bold">Northeastern University</h3>
            <p className="text-gray-400 text-sm mt-2">College of Engineering</p>
          </div>
          <div className="flex gap-6 text-gray-400 text-sm font-bold uppercase tracking-wider">
            <a href="#" className="hover:text-white">Privacy</a>
            <a href="#" className="hover:text-white">Accessibility</a>
            <a href="#" className="hover:text-white">Contact</a>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-600 text-xs">
          &copy; {new Date().getFullYear()} Northeastern University. All Rights Reserved.
        </div>
      </div>
    </footer>
  );
};
