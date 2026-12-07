import { CVData, TemplateMetadata } from '../types/cv'

export const DEFAULT_THEME = {
  primaryColor: '#2563eb', // Modern Blue
  fontFamily: 'Inter',
  fontSize: 'base' as const,
  spacing: 'normal' as const,
  showPhoto: true,
  sectionOrder: [
    'summary',
    'experience',
    'education',
    'projects',
    'skills',
    'certifications',
    'languages',
    'achievements',
    'references',
  ],
}

export const SAMPLE_CV_EN: CVData = {
  title: 'My Professional CV',
  language: 'en',
  templateId: 'modern-corporate',
  theme: DEFAULT_THEME,
  personalInfo: {
    fullName: 'Dulith Samarasinghe',
    jobTitle: 'Associate Software Engineer / Full Stack Developer',
    email: 'dulith.samarasinghe@email.com',
    phone: '+94 77 123 4567',
    location: 'Colombo, Sri Lanka',
    linkedin: 'linkedin.com/in/dulith-samarasinghe',
    portfolio: 'dulith.dev',
    photoUrl: '',
    extraDetails: [],
  },
  summary:
    'Dedicated and performance-driven Software Engineer with a strong foundation in full-stack web development, Python, React, and relational database design. Passionate about engineering clean, maintainable, and user-centric digital solutions.',
  education: [
    {
      id: 'edu-1',
      institution: 'University of Colombo School of Computing (UCSC)',
      degree: 'Bachelor of Science (Hons) in Information Systems',
      field: 'Software Engineering & Information Systems',
      startDate: '2021',
      endDate: '2025',
      current: false,
      grade: 'First Class Honours (GPA 3.82)',
      description: 'Specialized in Enterprise Systems Architecture, Cloud Computing, and Scalable Web Applications.',
    },
  ],
  experience: [
    {
      id: 'exp-1',
      company: 'Virtusa Sri Lanka',
      role: 'Software Engineering Intern',
      location: 'Colombo, Sri Lanka',
      employmentType: 'Internship',
      startDate: '2024-01',
      endDate: '2024-07',
      current: false,
      responsibilities: [
        'Developed RESTful microservices using Python Django and PostgreSQL, improving API response throughput by 22%.',
        'Implemented modern React UI components adhering to accessibility guidelines and responsive design principles.',
        'Collaborated with senior engineers in Agile sprints, automated test coverage, and CI/CD deployment pipelines.',
      ],
    },
  ],
  projects: [
    {
      id: 'proj-1',
      name: 'Smart Retail POS & Inventory Platform',
      description:
        'A comprehensive cloud point-of-sale system featuring real-time stock forecasting, barcode processing, and multi-branch synchronization.',
      technologies: ['React', 'TypeScript', 'Django REST Framework', 'PostgreSQL', 'Tailwind CSS'],
      projectUrl: 'https://github.com/example/retail-pos',
      responsibilities: [
        'Designed normalized PostgreSQL schemas with atomic transactions for financial data integrity.',
        'Engineered responsive POS cash register checkout interface with offline cache fallback.',
      ],
    },
    {
      id: 'proj-2',
      name: 'Automated Student Assessment Portal',
      description:
        'An academic evaluation portal handling coursework submission, automatic grading pipelines, and performance analytics.',
      technologies: ['Next.js', 'FastAPI', 'Redis', 'Docker'],
      projectUrl: 'https://github.com/example/student-portal',
      responsibilities: [
        'Built secure JWT authentication and role-based access control for students, lecturers, and administrators.',
      ],
    },
  ],
  skills: {
    technical: ['JavaScript / TypeScript', 'React', 'Python', 'Django', 'PostgreSQL', 'Tailwind CSS', 'Git & GitHub', 'REST APIs', 'Docker'],
    soft: ['Problem Solving', 'Team Collaboration', 'Agile / Scrum', 'Clear Communication', 'Critical Thinking'],
    other: ['Figma to Code', 'System Design Basics'],
    aiSuggested: [],
    groups: [
      {
        id: 'sg-tech',
        category: 'Technical Skills',
        items: ['JavaScript / TypeScript', 'React', 'Python', 'Django', 'PostgreSQL', 'Tailwind CSS', 'Git & GitHub', 'REST APIs', 'Docker'],
      },
      {
        id: 'sg-soft',
        category: 'Soft Skills',
        items: ['Problem Solving', 'Team Collaboration', 'Agile / Scrum', 'Clear Communication', 'Critical Thinking'],
      },
    ],
  },
  certifications: [
    {
      id: 'cert-1',
      name: 'AWS Certified Cloud Practitioner',
      issuer: 'Amazon Web Services',
      date: '2024',
      url: 'https://aws.amazon.com/verification',
    },
  ],
  languages: [
    {
      id: 'lang-1',
      language: 'English',
      proficiency: 'Professional Working Proficiency',
    },
    {
      id: 'lang-2',
      language: 'Sinhala',
      proficiency: 'Native / Bilingual',
    },
  ],
  achievements: [
    {
      id: 'ach-1',
      title: 'Dean’s Honor List (2022, 2023, 2024)',
      date: '2024',
      description: 'Awarded for maintaining top academic standing in the computing department.',
    },
  ],
  references: [
    {
      id: 'ref-1',
      name: 'Prof. K. A. Perera',
      position: 'Senior Lecturer, Department of Computing',
      organization: 'University of Colombo',
      email: 'kap@ucsc.cmb.ac.lk',
      phone: '+94 11 258 1245',
    },
  ],
  customSections: [],
}

export const BLANK_CV_EN: CVData = {
  title: 'My CV',
  language: 'en',
  templateId: 'modern-corporate',
  theme: DEFAULT_THEME,
  personalInfo: {
    fullName: '',
    jobTitle: '',
    email: '',
    phone: '',
    location: '',
    linkedin: '',
    portfolio: '',
    photoUrl: '',
    extraDetails: [],
  },
  summary: '',
  education: [],
  experience: [],
  projects: [],
  skills: {
    technical: [],
    soft: [],
    other: [],
    aiSuggested: [],
    groups: [],
  },
  certifications: [],
  languages: [],
  achievements: [],
  references: [],
  customSections: [],
}

export const TEMPLATES_LIST: TemplateMetadata[] = [
  {
    id: 'classic-professional',
    name: 'Classic Professional',
    description: 'Timeless, clean single-column layout with refined typography and classic dividers. Ideal for traditional corporate, legal, and academic roles.',
    category: 'Corporate',
    bestFor: 'Corporate, Banking, Law, Experienced Professionals',
    layout: 'single-column',
  },
  {
    id: 'modern-corporate',
    name: 'Modern Corporate',
    description: 'Polished two-column layout with a distinct sidebar for skills, contact, and certifications, paired with an impactful career timeline.',
    category: 'Corporate',
    bestFor: 'Tech professionals, Project Managers, Operations',
    layout: 'two-column-left',
  },
  {
    id: 'minimal-ats',
    name: 'Minimal ATS',
    description: 'High-speed ATS optimized single-column layout strictly formatted for maximum readability and automated parsing compatibility.',
    category: 'Minimal',
    bestFor: 'High-volume ATS job applications, Entry Level, Remote Jobs',
    layout: 'single-column',
  },
  {
    id: 'graduate',
    name: 'Graduate',
    description: 'Puts academic qualifications, coursework, key academic projects, and demonstrated technical competencies front and center.',
    category: 'Entry Level',
    bestFor: 'Fresh Graduates, Undergraduates, Higher Diploma Holders',
    layout: 'single-column',
  },
  {
    id: 'internship',
    name: 'Internship',
    description: 'Emphasizes practical projects, student leadership, technical skills, and career objective to help students land competitive internships.',
    category: 'Entry Level',
    bestFor: 'Internship Applicants, Trainee Positions, University Students',
    layout: 'two-column-left',
  },
  {
    id: 'technical',
    name: 'Technical',
    description: 'Engineered for developers, devops, and data engineers with a dedicated technical skills matrix, code repository links, and tech stack tags.',
    category: 'Tech',
    bestFor: 'Software Engineers, Web Developers, Data Scientists, DevOps',
    layout: 'split-header',
  },
  {
    id: 'creative',
    name: 'Creative',
    description: 'Contemporary aesthetic with stylish color accents, modern typographic balance, and visual hierarchy suited for design-conscious candidates.',
    category: 'Creative',
    bestFor: 'UI/UX Designers, Product Designers, Marketing, Content Creators',
    layout: 'two-column-left',
  },
  {
    id: 'executive',
    name: 'Executive',
    description: 'Authoritative, distinguished layout highlighting executive summary, organizational leadership, strategic achievements, and credentials.',
    category: 'Executive',
    bestFor: 'Directors, Senior Managers, Consultants, Department Leads',
    layout: 'single-column',
  },
  {
    id: 'academic',
    name: 'Academic',
    description: 'Structured layout accommodating in-depth academic appointments, research projects, publications, conferences, and formal references.',
    category: 'Academic',
    bestFor: 'Researchers, Lecturers, PhD Candidates, Teaching Assistants',
    layout: 'single-column',
  },
  {
    id: 'elegant-professional',
    name: 'Elegant Professional',
    description: 'Refined margins, tasteful header styling, harmonious serif headings, and generous breathing room for high-end presentation.',
    category: 'General',
    bestFor: 'Consulting, Finance, Luxury, Architecture, Public Relations',
    layout: 'single-column',
  },
]

