import type { Course, StudentProfile, Recommendation, User, PrerequisiteInfo, RecommendationTag } from '@/types';

// Mock User Data
export const mockUser: User = {
  id: '1',
  name: 'Tianyang',
  email: 'zhao.ti@northeastern.edu',
  role: 'student',
  nuid: '002654321'
};

// Mock Student Profile
export const mockStudentProfile: StudentProfile = {
  user: mockUser,
  gpa: 4.0,
  creditsCompleted: 8,
  totalCredits: 32,
  term: 'Spring 2025',
  interests: 'Software Engineering, Database Systems, Web Technologies',
  academicHistory: [
    { id: 1, courseCode: 'INFO 5100', courseTitle: 'Application Engineering and Development', term: 'Spring 2025', grade: 'A' },
    { id: 2, courseCode: 'DAMG 6210', courseTitle: 'Database Management Systems', term: 'Spring 2025', grade: 'A' }
  ],
  plannedCourses: []
};

// Helper to create prerequisite info
const createPrereq = (course: Course, isCompleted = false): PrerequisiteInfo => ({
  courseId: course.id,
  courseCode: course.code,
  courseTitle: course.title,
  isCompleted
});

// Define base courses first to reference them
const info5100: Course = {
  id: 1,
  code: 'INFO 5100',
  title: 'Application Engineering and Development',
  description: 'Takes students through systematically combining UX techniques, business processes, and complex data models to assemble user-friendly applications. Employs object-oriented paradigm using Java, covering visual user experience and system design principles. Final project involves building a full-stack business application.',
  credits: 4,
  difficulty: 'Intermediate',
  semester: 'Fall 2024',
  professor: 'Prof. Vishal Chawla',
  enrolled: 48,
  capacity: 50,
  location: 'Churchill Hall 103',
  isCore: true
};

const damg6210: Course = {
  id: 2,
  code: 'DAMG 6210',
  title: 'Data Management and Database Design',
  description: 'Covers fundamental database concepts including relational database design, SQL programming, normalization, indexing, and transaction management. Hands-on experience with MySQL, PostgreSQL, and NoSQL databases. Includes complex query writing and database optimization techniques.',
  credits: 4,
  difficulty: 'Intermediate',
  semester: 'Fall 2024',
  professor: 'Prof. Kal Bugrara',
  enrolled: 45,
  capacity: 50,
  location: 'Snell Engineering 220',
  isCore: true
};

const info7250: Course = {
  id: 7,
  code: 'INFO 7250',
  title: 'Engineering of Big-Data Systems',
  description: 'Introduction to big data frameworks including Hadoop, MongoDB, and NoSQL databases. Learn to build robust systems for managing and analyzing massive datasets. Covers distributed computing, MapReduce, data pipelines, and cloud-based big data solutions.',
  credits: 4,
  difficulty: 'Advanced',
  semester: 'Fall 2025',
  professor: 'Prof. Kal Bugrara',
  enrolled: 28,
  capacity: 35,
  location: 'Snell Library 082',
  matchPercentage: 88,
  matchReason: 'Natural progression from your database course. Critical for modern cloud-based systems.',
  prerequisites: [createPrereq(damg6210, true)],
  prerequisitesComplex: [{
    logicType: 'AND',
    courses: [createPrereq(damg6210, true)]
  }]
};

const info7255: Course = {
  id: 20,
  code: 'INFO 7255',
  title: 'Advanced Big-Data Applications and Indexing Techniques',
  description: 'Advanced indexing algorithms for Hadoop and NoSQL databases. Covers big-data design patterns, scalable graph databases, and full-text search optimization. Performance tuning for big data systems.',
  credits: 4,
  difficulty: 'Advanced',
  semester: 'Spring 2026',
  professor: 'Prof. Kal Bugrara',
  enrolled: 15,
  capacity: 25,
  location: 'Snell Library 082',
  matchPercentage: 83,
  matchReason: 'Specialized big data skills. Requires INFO 7250 prerequisite, excellent for data engineer path.',
  prerequisites: [createPrereq(info7250)],
  prerequisitesComplex: [{
    logicType: 'AND',
    courses: [createPrereq(info7250)]
  }]
};

// Mock Courses Data - Based on Northeastern University MSIS Program
export const mockCourses: Course[] = [
  info5100,
  damg6210,
  {
    id: 3,
    code: 'INFO 6205',
    title: 'Program Structure and Algorithms',
    description: 'Deep dive into data structures and algorithms using Java. Covers lists, stacks, queues, trees, hash tables, graphs, recursion, and sorting/searching algorithms. Emphasizes data abstraction, encapsulation, and algorithm complexity analysis. Essential for technical interviews.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Spring 2025',
    professor: 'Prof. Daniel Peters',
    enrolled: 42,
    capacity: 45,
    location: 'West Village H 210',
    isRecommended: true,
    matchPercentage: 95,
    matchReason: 'Essential foundation for advanced development roles. Strongly recommended after INFO 5100. High demand in industry.',
    prerequisites: [createPrereq(info5100, true)],
    prerequisitesComplex: [{
      logicType: 'AND',
      courses: [createPrereq(info5100, true)]
    }]
  },
  {
    id: 4,
    code: 'INFO 6150',
    title: 'Web Design and User Experience Engineering',
    description: 'Advanced UI engineering with React and Flutter. Covers responsive layouts, interactive elements, animation integration, and performance tuning. Build highly personalized web applications with dynamic user experiences. Modern frontend development practices.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Spring 2025',
    professor: 'Prof. Vishal Chawla',
    enrolled: 38,
    capacity: 45,
    location: 'Online Synchronous',
    isRecommended: true,
    matchPercentage: 92,
    matchReason: 'Perfect complement to your backend skills. Builds on INFO 5100 and matches your full-stack development interest.',
    prerequisites: [createPrereq(info5100, true)],
    prerequisitesComplex: [{
      logicType: 'AND',
      courses: [createPrereq(info5100, true)]
    }]
  },
  {
    id: 5,
    code: 'INFO 6250',
    title: 'Web Development Tools and Methods',
    description: 'Advanced server-side technologies for building enterprise web applications. Covers MVC frameworks, RESTful APIs, microservices architecture, and rich internet applications using Node.js, Express, and React. Focus on building scalable, data-intensive applications.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Spring 2025',
    professor: 'Prof. John Silva',
    enrolled: 40,
    capacity: 45,
    location: 'Hybrid',
    isRecommended: true,
    matchPercentage: 94,
    matchReason: 'Directly aligns with your full-stack development experience and builds advanced web engineering skills.',
    prerequisites: [createPrereq(info5100, true)],
    prerequisitesComplex: [{
      logicType: 'AND',
      courses: [createPrereq(info5100, true)]
    }]
  },
  {
    id: 6,
    code: 'INFO 6105',
    title: 'Data Science Engineering Methods and Tools',
    description: 'Fundamental machine learning algorithms and data science engineering techniques. Covers supervised and unsupervised learning, neural networks, deep learning, clustering, and recommender systems. Hands-on Python implementation with real-world case studies.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Spring 2025',
    professor: 'Prof. Dino Konstantopoulos',
    enrolled: 35,
    capacity: 40,
    location: 'Ryder Hall 155',
    matchPercentage: 85,
    matchReason: 'Expands your skill set into AI/ML domain. Growing field with high industry demand.',
    prerequisites: [],
    prerequisitesComplex: []
  },
  info7250,
  {
    id: 8,
    code: 'INFO 6350',
    title: 'Smartphones-Based Web Development',
    description: 'Mobile application development using cross-platform tools. Covers React Native, Flutter, and hybrid app development. Topics include mobile UI design, persistent storage, REST APIs integration, and deployment to iOS and Android platforms.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Summer 2025',
    professor: 'Prof. Shivani Bhargava',
    enrolled: 30,
    capacity: 40,
    location: 'Online Asynchronous',
    matchPercentage: 87,
    matchReason: 'Extends your web development skills to mobile platforms. Flexible summer online format.',
    prerequisites: [createPrereq(info5100, true)],
    prerequisitesComplex: [{
      logicType: 'AND',
      courses: [createPrereq(info5100, true)]
    }]
  },
  {
    id: 9,
    code: 'INFO 7245',
    title: 'Agile Software Development',
    description: 'Comprehensive coverage of agile methodologies including Scrum, Kanban, and adaptive SDLC. Hands-on approach to sprint planning, retrospectives, user stories, and continuous integration/deployment. Learn industry-standard agile practices.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Fall 2025',
    professor: 'Prof. Robin Hillyard',
    enrolled: 32,
    capacity: 40,
    location: 'Churchill Hall 207',
    matchPercentage: 83,
    matchReason: 'Essential for team-based development. Complements technical skills with process management.'
  },
  {
    id: 10,
    code: 'INFO 6255',
    title: 'Software Quality Control and Management',
    description: 'Software testing strategies, quality assurance methodologies, and risk analysis. Covers unit testing, integration testing, test automation, CI/CD pipelines, and software maintenance. Learn industry best practices for building reliable systems.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Summer 2025',
    professor: 'Prof. Amanda Evans',
    enrolled: 25,
    capacity: 35,
    location: 'Online Asynchronous',
    matchPercentage: 80,
    matchReason: 'Important for ensuring code quality and reliability. Valuable for senior engineering roles.',
    prerequisites: [createPrereq(info5100, true)]
  },
  {
    id: 11,
    code: 'DAMG 7250',
    title: 'Big Data Architecture and Governance',
    description: 'Creating and managing data-driven enterprises. Covers data architecture design, governance frameworks, data quality management, and building comprehensive data road maps. Focus on enterprise-scale data solutions and compliance.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Fall 2025',
    professor: 'Prof. Kal Bugrara',
    enrolled: 20,
    capacity: 30,
    location: 'West Village H 108',
    matchPercentage: 82,
    matchReason: 'Advanced database concepts building on DAMG 6210. Prepares for data architect roles.',
    prerequisites: [createPrereq(damg6210, true)]
  },
  {
    id: 12,
    code: 'INFO 7500',
    title: 'Cryptocurrency and Smart Contract Engineering',
    description: 'Deep dive into blockchain technology and smart contract development using Solidity. Covers decentralized applications, cryptocurrency systems, and blockchain architecture. Hands-on development of DApps and understanding of Web3 technologies.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Spring 2026',
    professor: 'Prof. Nik Bear Brown',
    enrolled: 18,
    capacity: 25,
    location: 'Hybrid',
    matchPercentage: 78,
    matchReason: 'Emerging technology with growing demand. Unique specialization opportunity in blockchain.',
    prerequisites: [createPrereq(info5100, true)]
  },
  {
    id: 13,
    code: 'CSYE 6200',
    title: 'Concepts of Object-Oriented Design',
    description: 'Advanced object-oriented programming using Java. Deep coverage of design patterns, inheritance, composition, interfaces, and Java frameworks including Swing and Collections. Requires substantial programming project demonstrating OOP principles.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Spring 2025',
    professor: 'Prof. Daniel Peters',
    enrolled: 35,
    capacity: 40,
    location: 'Churchill Hall 103',
    matchPercentage: 86,
    matchReason: 'Strengthens your Java expertise. Popular alternative to INFO 6205 for deep OOP understanding.'
  },
  {
    id: 14,
    code: 'INFO 7205',
    title: 'Advanced Application Engineering Project',
    description: 'Master advanced software design for building complex, high-performance applications. Addresses concurrency, scalability, replication, and failover for systems supporting millions of users. Capstone-level engineering project.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Fall 2025',
    professor: 'Prof. Vishal Chawla',
    enrolled: 22,
    capacity: 30,
    location: 'West Village H 210',
    matchPercentage: 89,
    matchReason: 'Capstone project course. Perfect for demonstrating comprehensive engineering skills.',
    prerequisites: [createPrereq(info5100, true), createPrereq(damg6210, true)],
    prerequisitesComplex: [{
      logicType: 'AND',
      courses: [createPrereq(info5100, true), createPrereq(damg6210, true)]
    }]
  },
  {
    id: 15,
    code: 'INFO 6215',
    title: 'Business Analysis and Information Engineering',
    description: 'System development lifecycle, requirements engineering, and UML modeling. Covers business process design, software requirements specification, and translating business needs into technical solutions. Hands-on with modeling tools.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Summer 2025',
    professor: 'Prof. Sarah Mitchell',
    enrolled: 28,
    capacity: 35,
    location: 'Online Asynchronous',
    matchPercentage: 75,
    matchReason: 'Bridges technical and business domains. Useful for product management career paths.'
  },
  {
    id: 16,
    code: 'DAMG 6105',
    title: 'Data Science Engineering with Python',
    description: 'Python programming for data science applications. Covers NumPy, Pandas, data manipulation, complex numerical calculations, and working with large datasets. Foundation for data science and machine learning work.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Spring 2025',
    professor: 'Prof. Dino Konstantopoulos',
    enrolled: 40,
    capacity: 45,
    location: 'Ryder Hall 233',
    matchPercentage: 84,
    matchReason: 'Python is essential for modern development. Opens doors to data science and ML specializations.'
  },
  {
    id: 17,
    code: 'INFO 7390',
    title: 'Advances in Data Sciences and Architecture',
    description: 'Advanced data transformation, integration, and business intelligence solutions. Covers data quality management, meta-model design, ETL processes, and creating data-driven enterprise systems. Focus on real-world data challenges.',
    credits: 4,
    difficulty: 'Advanced',
    semester: 'Fall 2025',
    professor: 'Prof. Kal Bugrara',
    enrolled: 24,
    capacity: 30,
    location: 'Snell Engineering 220',
    matchPercentage: 81,
    matchReason: 'Advanced data engineering skills. Prepares for senior data architecture roles.',
    prerequisites: [createPrereq(damg6210, true)]
  },
  {
    id: 18,
    code: 'CSYE 7280',
    title: 'User Experience Design and Testing',
    description: 'Human-computer interaction principles, usability testing, and UX research methods. Learn to design intuitive interfaces through user research, prototyping, and iterative testing. Covers accessibility and inclusive design.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Spring 2025',
    professor: 'Prof. Michael Weintraub',
    enrolled: 30,
    capacity: 35,
    location: 'Online Synchronous',
    matchPercentage: 79,
    matchReason: 'Complements your development skills with design thinking. Important for frontend specialization.'
  },
  {
    id: 19,
    code: 'INFO 6245',
    title: 'Planning and Managing Information Systems Development',
    description: 'IT project management using PMBOK standards. Covers project planning, resource allocation, risk management, and portfolio analysis. Includes hands-on project planning exercises and case studies from Harvard Business School.',
    credits: 4,
    difficulty: 'Intermediate',
    semester: 'Summer 2025',
    professor: 'Prof. Robert Chen',
    enrolled: 26,
    capacity: 35,
    location: 'Online Asynchronous',
    matchPercentage: 76,
    matchReason: 'Leadership and project management skills. Valuable for transitioning to management roles.'
  },
  info7255
];

// Mock Recommendations Data - Tailored for Spring 2025 semester
export const mockRecommendations: Recommendation[] = [
  {
    id: 1,
    score: 100,
    course: mockCourses[2], // INFO 6205
    reason: 'Fundamental algorithms course required for most advanced electives. Essential for technical interviews and software engineering roles. Best taken immediately after INFO 5100.',
    type: 'Degree Requirements',
    tags: [
      { type: 'Interest Match', value: 'Software Engineering' },
      { type: 'Core Requirement', value: 'Core' },
      { type: 'Popular', value: 'Interview Prep' }
    ]
  },
  {
    id: 2,
    score: 96,
    course: mockCourses[4], // INFO 6250
    reason: 'Directly builds on your full-stack experience from 36Creators. Covers Node.js and React ecosystem you already know. High industry demand for these skills.',
    type: 'Next Semester',
    tags: [
      { type: 'Interest Match', value: 'Web Technologies' },
      { type: 'Advanced', value: 'Advanced Web' },
      { type: 'Popular', value: 'Full Stack' }
    ]
  },
  {
    id: 3,
    score: 94,
    course: mockCourses[3], // INFO 6150
    reason: 'React and modern frontend engineering. Complements your backend strengths and creates well-rounded full-stack profile. Same professor as INFO 5100.',
    type: 'Popular',
    tags: [
      { type: 'Interest Match', value: 'Web Technologies' },
      { type: 'GPA Booster', value: 'High Avg Grade' },
      { type: 'Popular', value: 'Frontend' }
    ]
  },
  {
    id: 4,
    score: 90,
    course: mockCourses[15], // DAMG 6105
    reason: 'Python is critical for data engineering and ML roles. Strong foundation for advanced data science courses. Your database background provides good context.',
    type: 'Degree Requirements',
    tags: [
      { type: 'Interest Match', value: 'Data Science' },
      { type: 'Advanced', value: 'Python' }
    ]
  },
  {
    id: 5,
    score: 87,
    course: mockCourses[12], // CSYE 6200
    reason: 'Alternative to INFO 6205 with deeper OOP focus. Great preparation for system design interviews. Popular with students targeting big tech companies.',
    type: 'Degree Requirements',
    tags: [
      { type: 'Interest Match', value: 'Software Engineering' },
      { type: 'Advanced', value: 'Deep OOP' }
    ]
  },
  {
    id: 6,
    score: 85,
    course: mockCourses[5], // INFO 6105
    reason: 'Opens door to AI/ML specialization. Increasingly important in modern software systems. Can differentiate your profile in job market.',
    type: 'Next Semester',
    tags: [
      { type: 'Interest Match', value: 'Machine Learning' },
      { type: 'Advanced', value: 'Data Science' }
    ]
  }
];

export const AVAILABLE_INTERESTS = [
  'Software Engineering',
  'Database Systems',
  'Web Technologies',
  'Cloud Computing',
  'Data Science',
  'Machine Learning',
  'Artificial Intelligence',
  'Cybersecurity',
  'Project Management',
  'User Experience (UX)',
  'Blockchain',
  'Mobile Development',
  'DevOps'
];

// Additional utility data
export const semesterOptions = [
  'Spring 2025',
  'Summer 2025', 
  'Fall 2025',
  'Spring 2026'
];

export const difficultyLevels = [
  'Beginner',
  'Intermediate', 
  'Advanced'
];

export const professorList = [
  'Prof. Vishal Chawla',
  'Prof. Kal Bugrara',
  'Prof. Daniel Peters',
  'Prof. Dino Konstantopoulos',
  'Prof. John Silva',
  'Prof. Robin Hillyard',
  'Prof. Nik Bear Brown'
];
