import { CVData, ATSAnalysisResult, JobMatchResult, TemplateId } from '../types/cv'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'

function getAuthHeader(): Record<string, string> {
  const token = localStorage.getItem('smartcv_access_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
}

export interface AuthResponse {
  access: string
  refresh: string
  user: {
    id: string
    email: string
    name: string
    isVerified: boolean
  }
}

export const ApiService = {
  // Authentication
  async register(data: { email: string; password: string; name: string }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/register/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      let msg = err.detail || err.message || err.error
      if (!msg && typeof err === 'object') {
        const firstVal = Object.values(err)[0]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      throw new Error(msg || 'Registration failed. Please check your details.')
    }
    return res.json()
  },

  async login(credentials: { email: string; password: string }): Promise<AuthResponse> {
    const res = await fetch(`${API_BASE_URL}/auth/login/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(credentials),
    })
    if (!res.ok) {
      const err = await res.json().catch(() => ({}))
      let msg = err.detail || err.message || err.error
      if (!msg && typeof err === 'object') {
        const firstVal = Object.values(err)[0]
        msg = Array.isArray(firstVal) ? firstVal[0] : String(firstVal)
      }
      throw new Error(msg || 'Invalid email or password.')
    }
    return res.json()
  },

  async getProfile() {
    const res = await fetch(`${API_BASE_URL}/auth/profile/`, {
      headers: { ...getAuthHeader() },
    })
    if (!res.ok) throw new Error('Failed to load profile')
    return res.json()
  },

  // Document & Image Parsing
  async parseDocument(file: File): Promise<{ extractedCV: Partial<CVData>; originalText: string }> {
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetch(`${API_BASE_URL}/documents/parse-document/`, {
      method: 'POST',
      body: formData,
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to parse document')
    }
    return res.json()
  },

  async parseImage(file: File): Promise<{
    extractedCV: Partial<CVData>
    recommendedTemplate?: TemplateId
    detectedStyles?: { primaryColor?: string }
    originalText: string
  }> {
    const formData = new FormData()
    formData.append('image', file)
    const res = await fetch(`${API_BASE_URL}/documents/parse-image/`, {
      method: 'POST',
      body: formData,
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to analyze CV image')
    }
    return res.json()
  },

  // AI Services
  async extractFromDescription(description: string, targetLanguage: 'en' = 'en'): Promise<Partial<CVData>> {
    const res = await fetch(`${API_BASE_URL}/ai/extract-description/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ description, targetLanguage }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to process description')
    }
    return res.json()
  },

  async generateSummary(cvData: Partial<CVData>, tone = 'professional'): Promise<{ summary: string }> {
    const res = await fetch(`${API_BASE_URL}/ai/generate-summary/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData, tone }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to generate summary')
    }
    return res.json()
  },

  async improveContent(
    section: string,
    content: string,
    instruction: 'make_professional' | 'make_concise' | 'fix_grammar' | 'internship_focus' | 'senior_impact'
  ): Promise<{ improvedText: string }> {
    const res = await fetch(`${API_BASE_URL}/ai/improve-content/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section, content, instruction }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to improve content')
    }
    return res.json()
  },

  async suggestSkills(cvData: Partial<CVData>): Promise<{ suggestedSkills: string[] }> {
    const res = await fetch(`${API_BASE_URL}/ai/suggest-skills/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to suggest skills')
    }
    return res.json()
  },

  async analyzeATS(cvData: CVData): Promise<ATSAnalysisResult> {
    const res = await fetch(`${API_BASE_URL}/ai/analyze-ats/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to run ATS analysis')
    }
    return res.json()
  },

  async matchJob(cvData: CVData, jobDescription: string): Promise<JobMatchResult> {
    const res = await fetch(`${API_BASE_URL}/ai/match-job/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData, jobDescription }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to analyze job match')
    }
    return res.json()
  },

  async generateCoverLetter(cvData: CVData, jobDescription: string): Promise<{ coverLetter: string }> {
    const res = await fetch(`${API_BASE_URL}/ai/generate-cover-letter/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData, jobDescription }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to generate cover letter')
    }
    return res.json()
  },

  async translateCV(cvData: CVData, targetLanguage: 'en'): Promise<CVData> {
    const res = await fetch(`${API_BASE_URL}/ai/translate-cv/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData, targetLanguage }),
    })
    if (!res.ok) {
      const err = await res.json()
      throw new Error(err.detail || err.error || 'Failed to translate CV')
    }
    return res.json()
  },

  // Export
  async exportDOCX(cvData: CVData): Promise<Blob> {
    const res = await fetch(`${API_BASE_URL}/documents/export-docx/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ cvData }),
    })
    if (!res.ok) throw new Error('Failed to generate DOCX')
    return res.blob()
  },

  // Registered Cloud CVs
  async getCloudCVs(): Promise<CVData[]> {
    const res = await fetch(`${API_BASE_URL}/cvs/`, {
      headers: { ...getAuthHeader() },
    })
    if (!res.ok) throw new Error('Failed to fetch CVs')
    return res.json()
  },

  async saveCloudCV(cvData: CVData): Promise<CVData> {
    const res = await fetch(`${API_BASE_URL}/cvs/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error('Failed to save CV')
    return res.json()
  },

  async updateCloudCV(id: string, cvData: CVData): Promise<CVData> {
    const res = await fetch(`${API_BASE_URL}/cvs/${id}/`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error('Failed to update CV')
    return res.json()
  },

  async duplicateCV(id: string): Promise<CVData> {
    const res = await fetch(`${API_BASE_URL}/cvs/${id}/duplicate/`, {
      method: 'POST',
      headers: { ...getAuthHeader() },
    })
    if (!res.ok) throw new Error('Failed to duplicate CV')
    return res.json()
  },

  async deleteCloudCV(id: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/cvs/${id}/`, {
      method: 'DELETE',
      headers: { ...getAuthHeader() },
    })
    if (!res.ok) throw new Error('Failed to delete CV')
  },

  async claimGuestCV(cvData: CVData): Promise<CVData> {
    const res = await fetch(`${API_BASE_URL}/cvs/claim/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getAuthHeader() },
      body: JSON.stringify(cvData),
    })
    if (!res.ok) throw new Error('Failed to claim guest CV')
    return res.json()
  },
}
