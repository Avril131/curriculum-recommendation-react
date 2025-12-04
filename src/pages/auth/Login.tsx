import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES } from '../../utils/constants';

export const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    // @TODO: Implement actual login logic
    console.log('Login with:', email, password);
    navigate(ROUTES.DASHBOARD);
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-white p-4 min-h-screen">
      <div className="mb-8 text-center">
        <div className="bg-neuRed w-16 h-16 flex items-center justify-center rounded-full font-bold text-4xl text-white font-serif mx-auto mb-4">
          N
        </div>
        <h1 className="text-3xl font-bold text-neuBlack uppercase tracking-wide">Northeastern University</h1>
        <p className="text-neuDark mt-2 font-light text-lg">College of Engineering | MSIS</p>
      </div>

      <div className="bg-white border border-gray-200 p-8 md:p-10 shadow-xl w-full max-w-md relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-neuRed"></div>
        
        <h2 className="text-2xl font-bold text-neuBlack mb-6">Sign In</h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-5">
            <label className="block text-neuBlack text-sm font-bold mb-2 uppercase">Northeastern Email</label>
            <input 
              type="email" 
              className="neu-input" 
              placeholder="student@northeastern.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="mb-8">
            <label className="block text-neuBlack text-sm font-bold mb-2 uppercase">Password</label>
            <input 
              type="password" 
              className="neu-input" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <button className="w-full neu-btn-primary py-3 px-4 rounded shadow-md uppercase tracking-wider">
            Log In
          </button>
        </form>
        <div className="mt-6 text-center text-sm">
          <p className="text-gray-600">
            New student? <Link to={ROUTES.REGISTER} className="neu-link">Create Account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};
