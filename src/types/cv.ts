export type Language = 'en'

export interface PersonalExtraDetail {
  id: string
  title: string
  description: string
}

export interface PersonalInfo {
  fullName: string
  jobTitle: string
  email: string
  phone: string
  location: string
  linkedin: string
  portfolio: string
  photoUrl?: string
  extraDetails?: PersonalExtraDetail[]
}

export interface EducationItem {
  id: string
  institution: string
  degree: string
  field: string
  startDate: string
  endDate: string
  current: boolean
  grade?: string
  description?: string
}

export interface ExperienceItem {
  id: string
  company: string
  role: string
  location?: string
  employmentType?: string
  startDate: string
  endDate: string
  current: boolean
  responsibilities: string[]
}

export interface ProjectItem {
  id: string
  name: string
  description: string
  technologies: string[]
  projectUrl?: string
  startDate?: string
  endDate?: string
  current?: boolean
  responsibilities?: string[]
}

export interface SkillGroupItem {
  id: string
  category: string
  items: string[]
}

export interface SkillCategory {
  technical: string[]
  soft: string[]
  other: string[]
  aiSuggested: string[]
  groups?: SkillGroupItem[]
}

export interface CertificationItem {
  id: string
  name: string
  issuer: string
  date?: string
  description?: string
  url?: string
}

export interface LanguageItem {
  id: string
  language: string
  proficiency: string
}

export interface AchievementItem {
  id: string
  title: string
  date?: string
  description: string
  link?: string
}

export interface ReferenceItem {
  id: string
  name: string
  position: string
  organization: string
  email?: string
  phone?: string
}

export interface CustomSectionItem {
  id: string
  title: string
  subtitle?: string
  startDate?: string
  endDate?: string
  current?: boolean
  date?: string
  description?: string
  link?: string
}

export interface CustomSection {
  id: string
  category?: string
  heading: string
  items: CustomSectionItem[]
}

export type TemplateId =
  | 'classic-professional'
  | 'modern-corporate'
  | 'minimal-ats'
  | 'graduate'
  | 'internship'
  | 'technical'
  | 'creative'
  | 'executive'
  | 'academic'
  | 'elegant-professional'

export interface ThemeConfig {
  primaryColor: string
  secondaryColor?: string
  fontFamily: string
  fontSize: 'sm' | 'base' | 'lg'
  spacing: 'compact' | 'normal' | 'relaxed'
  showPhoto: boolean
  sectionOrder: string[]
}

export interface CVData {
  id?: string
  title: string
  language: Language
  templateId: TemplateId
  theme: ThemeConfig
  personalInfo: PersonalInfo
  summary: string
  education: EducationItem[]
  experience: ExperienceItem[]
  projects: ProjectItem[]
  skills: SkillCategory
  certifications: CertificationItem[]
  languages: LanguageItem[]
  achievements: AchievementItem[]
  references: ReferenceItem[]
  customSections: CustomSection[]
  updatedAt?: string
}

export interface ATSAnalysisResult {
  score: number
  formattingScore: number
  readabilityScore: number
  sectionsScore: number
  keywordsScore: number
  summaryFeedback: string
  strengths: string[]
  improvements: string[]
  missingEssentials: string[]
  actionVerbsFound: string[]
}

export interface JobMatchResult {
  matchPercentage: number
  matchingSkills: string[]
  missingSkills: string[]
  relevantExperience: string[]
  recommendedKeywords: string[]
  tailoringAdvice: string[]
}

export interface TemplateMetadata {
  id: TemplateId
  name: string
  description: string
  category: 'General' | 'Corporate' | 'Minimal' | 'Entry Level' | 'Tech' | 'Creative' | 'Executive' | 'Academic'
  previewImage?: string
  bestFor: string
  layout: 'single-column' | 'two-column-left' | 'two-column-right' | 'split-header'
}
