// Format GPA
export const formatGPA = (gpa: number | undefined | null) => {
  return typeof gpa === 'number' ? gpa.toFixed(2) : '0.00';
};

// Calculate Enrollment Percentage
export const calculateEnrollmentPercentage = (current: number, capacity: number) => {
  if (!capacity || capacity === 0) return 0;
  return Math.round((current / capacity) * 100);
};

// Format Date
export const formatDate = (dateString: string) => {
  const options: Intl.DateTimeFormatOptions = { year: 'numeric', month: 'long', day: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
};

// Truncate Text
export const truncateText = (text: string, maxLength: number) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

// Validate Email
export const isValidEmail = (email: string) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Generate Random ID (Temporary)
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Debounce Function
export const debounce = (func: Function, delay: number) => {
  let timeoutId: ReturnType<typeof setTimeout>;
  return (...args: any[]) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => func(...args), delay);
  };
};
