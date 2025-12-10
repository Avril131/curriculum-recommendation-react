// Complete career tags list (standardized)

export const CAREER_TAGS = {
  // Technology Domains
  TECHNOLOGY_DOMAINS: [
    'Software Engineering',
    'Web Development',
    'Data Science',
    'Machine Learning',
    'Artificial Intelligence',
    'Cloud Computing',
    'Cybersecurity',
    'Mobile Development',
    'DevOps',
    'Database Administration',
    'System Architecture',
    'Network Engineering',
    'Game Development',
    'Embedded Systems',
    'IoT Development',
    'Blockchain Development',
  ],

  // Programming Languages
  PROGRAMMING_LANGUAGES: [
    'Java Programming',
    'Python Programming',
    'JavaScript',
    'TypeScript',
    'C++ Programming',
    'C# Programming',
    'SQL',
    'Ruby',
    'Go Programming',
    'Scala',
    'Kotlin',
    'Swift',
    'PHP',
    'R Programming',
  ],

  // Frontend Technologies
  FRONTEND_TECHNOLOGIES: [
    'React',
    'Angular',
    'Vue.js',
    'HTML/CSS',
    'UI/UX Design',
    'Responsive Design',
    'Frontend Development',
    'Web Design',
    'Mobile UI',
    'Progressive Web Apps',
  ],

  // Backend Technologies
  BACKEND_TECHNOLOGIES: [
    'Backend Development',
    'Node.js',
    'Spring Boot',
    'Django',
    'Flask',
    'Express.js',
    'RESTful APIs',
    'GraphQL',
    'Microservices',
    'API Development',
  ],

  // Data & AI
  DATA_AI: [
    'Data Analysis',
    'Big Data',
    'Data Engineering',
    'Machine Learning',
    'Deep Learning',
    'Natural Language Processing',
    'Computer Vision',
    'Data Visualization',
    'Statistical Analysis',
    'Predictive Analytics',
    'Business Intelligence',
  ],

  // Databases
  DATABASES: [
    'Database Design',
    'SQL Databases',
    'NoSQL Databases',
    'PostgreSQL',
    'MongoDB',
    'MySQL',
    'Redis',
    'Database Optimization',
    'Data Modeling',
  ],

  // Cloud & Infrastructure
  CLOUD_INFRASTRUCTURE: [
    'Cloud Computing',
    'AWS',
    'Azure',
    'Google Cloud Platform',
    'Docker',
    'Kubernetes',
    'Cloud Architecture',
    'Serverless Computing',
    'Infrastructure as Code',
    'CI/CD',
  ],

  // Development Types
  DEVELOPMENT_TYPES: [
    'Full Stack Development',
    'Mobile App Development',
    'Desktop Applications',
    'Enterprise Applications',
    'SaaS Development',
    'Platform Engineering',
  ],

  // Core Skills
  CORE_SKILLS: [
    'Algorithms',
    'Data Structures',
    'System Design',
    'Object-Oriented Design',
    'Functional Programming',
    'Problem Solving',
    'Code Optimization',
    'Performance Optimization',
    'Testing',
    'Debugging',
  ],

  // Methodologies & Soft Skills
  METHODOLOGIES_SOFT_SKILLS: [
    'Agile Development',
    'Scrum',
    'Technical Interviews',
    'Software Architecture',
    'Design Patterns',
    'Code Review',
    'Technical Documentation',
    'Version Control',
    'Git',
    'Collaboration',
  ],

  // Security & Quality
  SECURITY_QUALITY: [
    'Security Engineering',
    'Application Security',
    'Network Security',
    'Encryption',
    'Authentication',
    'Authorization',
    'Quality Assurance',
    'Test Automation',
    'Unit Testing',
  ],

  // Emerging Technologies
  EMERGING_TECHNOLOGIES: [
    'Blockchain',
    'Smart Contracts',
    'AR/VR Development',
    'Quantum Computing',
    'Edge Computing',
    '5G Technologies',
  ],
};

// Flatten all tags
export const ALL_CAREER_TAGS = [
  ...CAREER_TAGS.TECHNOLOGY_DOMAINS,
  ...CAREER_TAGS.PROGRAMMING_LANGUAGES,
  ...CAREER_TAGS.FRONTEND_TECHNOLOGIES,
  ...CAREER_TAGS.BACKEND_TECHNOLOGIES,
  ...CAREER_TAGS.DATA_AI,
  ...CAREER_TAGS.DATABASES,
  ...CAREER_TAGS.CLOUD_INFRASTRUCTURE,
  ...CAREER_TAGS.DEVELOPMENT_TYPES,
  ...CAREER_TAGS.CORE_SKILLS,
  ...CAREER_TAGS.METHODOLOGIES_SOFT_SKILLS,
  ...CAREER_TAGS.SECURITY_QUALITY,
  ...CAREER_TAGS.EMERGING_TECHNOLOGIES,
];

// Tags organized by category (for UI display)
export const CAREER_TAGS_BY_CATEGORY = [
  { category: 'Technology Domains', tags: CAREER_TAGS.TECHNOLOGY_DOMAINS },
  { category: 'Programming Languages', tags: CAREER_TAGS.PROGRAMMING_LANGUAGES },
  { category: 'Frontend Technologies', tags: CAREER_TAGS.FRONTEND_TECHNOLOGIES },
  { category: 'Backend Technologies', tags: CAREER_TAGS.BACKEND_TECHNOLOGIES },
  { category: 'Data & AI', tags: CAREER_TAGS.DATA_AI },
  { category: 'Databases', tags: CAREER_TAGS.DATABASES },
  { category: 'Cloud & Infrastructure', tags: CAREER_TAGS.CLOUD_INFRASTRUCTURE },
  { category: 'Development Types', tags: CAREER_TAGS.DEVELOPMENT_TYPES },
  { category: 'Core Skills', tags: CAREER_TAGS.CORE_SKILLS },
  { category: 'Methodologies & Soft Skills', tags: CAREER_TAGS.METHODOLOGIES_SOFT_SKILLS },
  { category: 'Security & Quality', tags: CAREER_TAGS.SECURITY_QUALITY },
  { category: 'Emerging Technologies', tags: CAREER_TAGS.EMERGING_TECHNOLOGIES },
];

