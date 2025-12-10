import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES, VALIDATION } from '@/utils/constants';
import { authService } from '@/services/authService';
import { useToast } from '@/context/ToastContext';

export const Login = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setEmail(e.target.value);
    if (errors.email) {
      setErrors({ ...errors, email: '' });
    }
  };

  const handlePasswordChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPassword(e.target.value);
    if (errors.password) {
      setErrors({ ...errors, password: '' });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!VALIDATION.EMAIL_REGEX.test(email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      await authService.login(email, password);
      showToast('Login successful! Redirecting...', 'success');
      // Redirect to dashboard after successful login
      setTimeout(() => {
        navigate(ROUTES.DASHBOARD);
      }, 500);
    } catch (error: any) {
      console.error('Login error:', error);
      // Extract error message from response
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Login failed. Please check your credentials.';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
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
              className={`neu-input ${errors.email ? 'border-red-500' : ''}`}
              placeholder="student@northeastern.edu"
              value={email}
              onChange={handleEmailChange}
              disabled={loading}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>
          <div className="mb-8">
            <label className="block text-neuBlack text-sm font-bold mb-2 uppercase">Password</label>
            <input 
              type="password" 
              className={`neu-input ${errors.password ? 'border-red-500' : ''}`}
              placeholder="••••••••"
              value={password}
              onChange={handlePasswordChange}
              disabled={loading}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>
          <button 
            type="submit"
            className="w-full neu-btn-primary py-3 px-4 rounded shadow-md uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Log In'}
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
