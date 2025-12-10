import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ROUTES, VALIDATION } from '@/utils/constants';
import { authService } from '@/services/authService';
import { useToast } from '@/context/ToastContext';

export const Register = () => {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    // Clear error when user starts typing
    if (errors[e.target.name]) {
      setErrors({
        ...errors,
        [e.target.name]: ''
      });
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.username.trim()) {
      newErrors.username = 'Username is required';
    } else if (formData.username.length < 3) {
      newErrors.username = 'Username must be at least 3 characters';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!VALIDATION.EMAIL_REGEX.test(formData.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < VALIDATION.PASSWORD_MIN_LENGTH) {
      newErrors.password = `Password must be at least ${VALIDATION.PASSWORD_MIN_LENGTH} characters`;
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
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
      await authService.register(
        formData.firstName,
        formData.lastName,
        formData.username,
        formData.email,
        formData.password
      );
      showToast('Registration successful! Redirecting to dashboard...', 'success');
      // Redirect to dashboard after successful registration
      setTimeout(() => {
        navigate(ROUTES.DASHBOARD);
      }, 1000);
    } catch (error: any) {
      console.error('Registration error:', error);
      const errorMessage = error.response?.data?.message || error.response?.data?.error?.message || error.message || 'Registration failed. Please try again.';
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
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
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">First Name</label>
            <input 
              type="text" 
              name="firstName"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.firstName ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.firstName}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.firstName && (
              <p className="text-red-500 text-xs mt-1">{errors.firstName}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Last Name</label>
            <input 
              type="text" 
              name="lastName"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.lastName ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.lastName}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.lastName && (
              <p className="text-red-500 text-xs mt-1">{errors.lastName}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Username</label>
            <input 
              type="text" 
              name="username"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.username ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.username}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.username && (
              <p className="text-red-500 text-xs mt-1">{errors.username}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Email</label>
            <input 
              type="email" 
              name="email"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.email ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.email}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.email && (
              <p className="text-red-500 text-xs mt-1">{errors.email}</p>
            )}
          </div>
          <div className="mb-4">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Password</label>
            <input 
              type="password" 
              name="password"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.password ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.password}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.password && (
              <p className="text-red-500 text-xs mt-1">{errors.password}</p>
            )}
          </div>
          <div className="mb-6">
            <label className="block text-neuBlack text-xs font-bold mb-1 uppercase">Confirm Password</label>
            <input 
              type="password" 
              name="confirmPassword"
              className={`w-full px-3 py-2 border focus:outline-none ${
                errors.confirmPassword ? 'border-red-500' : 'border-gray-300 focus:border-neuRed'
              }`}
              value={formData.confirmPassword}
              onChange={handleChange}
              disabled={loading}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-xs mt-1">{errors.confirmPassword}</p>
            )}
          </div>
          <button 
            type="submit"
            className="w-full neu-btn-primary py-3 px-4 rounded uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={loading}
          >
            {loading ? 'Registering...' : 'Register'}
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
