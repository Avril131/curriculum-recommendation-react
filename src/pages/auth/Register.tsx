import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '@/utils/constants';

export const Register = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // @TODO: Implement actual registration logic
    console.log('Register with:', formData);
    navigate(ROUTES.LOGIN);
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-neuGray p-4 min-h-screen">
      <div className="bg-white border border-gray-200 p-8 md:p-10 shadow-xl w-full max-w-md relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-neuRed"></div>
        <div className="text-center mb-6">
          <div className="bg-neuRed w-12 h-12 flex items-center justify-center rounded-full font-bold text-2xl text-white font-serif mx-auto mb-4">
            N
          </div>
          <h2 className="text-2xl font-bold text-neuBlack">Create Account</h2>
          <p className="text-sm text-gray-500">Join the MSIS community</p>
        </div>
        
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Full Name</label>
            <input 
              type="text" 
              name="fullName"
              className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-neuRed"
              value={formData.fullName}
              onChange={handleChange}
            />
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Email</label>
            <input 
              type="email" 
              name="email"
              className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-neuRed"
              value={formData.email}
              onChange={handleChange}
            />
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Password</label>
            <input 
              type="password" 
              name="password"
              className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-neuRed"
              value={formData.password}
              onChange={handleChange}
            />
          </div>
          <div className="mb-6">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Confirm Password</label>
            <input 
              type="password" 
              name="confirmPassword"
              className="w-full px-3 py-2 border border-gray-300 focus:outline-none focus:border-neuRed"
              value={formData.confirmPassword}
              onChange={handleChange}
            />
          </div>
          <button className="w-full neu-btn-primary py-3 px-4 rounded uppercase tracking-wider">
            Register
          </button>
        </form>
        <div className="mt-4 text-center text-sm">
          <p className="text-gray-600">
            Already have an account? <Link to={ROUTES.LOGIN} className="neu-link">Log in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
