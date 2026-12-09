import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  Download,
  Palette,
  FileCheck2,
  Briefcase,
  GraduationCap,
  Wrench,
  Award,
  FileText,
  Plus,
  Trash2,
  Save,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp,
  ArrowUp,
  ArrowDown,
  Layout,
  FileCode2,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Eye,
  Edit3,
  Loader2,
  X,
  Languages as LanguagesIcon,
  Users,
  Trophy,
  FolderPlus,
} from 'lucide-react'
import { CVData, SkillGroupItem } from '../types/cv'
import { StorageService } from '../services/storage'
import { ApiService } from '../services/api'
import { CVRenderer } from '../components/templates/CVRenderer'
import { DownloadPdfModal } from '../components/ui/DownloadPdfModal'
import { TEMPLATES_LIST, SAMPLE_CV_EN, DEFAULT_THEME } from '../utils/defaults'
import { DEFAULT_BODY_SECTION_ORDER } from '../components/templates/templateHelpers'

const LANGUAGE_PROFICIENCY_OPTIONS = [
  'Fluent',
  'Native / Bilingual',
  'Advanced / Proficient',
  'Normal / Intermediate',
  'Conversational',
  'Basic / Beginner',
]

function normalizeLoadedCV(raw: CVData): CVData {
  // Ensure skill groups exist if loaded from legacy technical/soft/other
  let groups: SkillGroupItem[] = raw.skills?.groups ? [...raw.skills.groups] : []
  if (groups.length === 0) {
    if (raw.skills?.technical?.length) {
      groups.push({ id: 'sg-tech', category: 'Technical Skills', items: [...raw.skills.technical] })
    }
    if (raw.skills?.soft?.length) {
      groups.push({ id: 'sg-soft', category: 'Soft Skills', items: [...raw.skills.soft] })
    }
    if (raw.skills?.other?.length) {
      groups.push({ id: 'sg-other', category: 'Other Skills', items: [...raw.skills.other] })
    }
  }

  // Ensure sectionOrder covers all standard body sections & custom sections
  const customKeys = (raw.customSections || []).map((cs) => `custom:${cs.id}`)
  const existingOrder = (raw.theme?.sectionOrder || []).filter((k) => k !== 'personal')
  const known = [...DEFAULT_BODY_SECTION_ORDER, ...customKeys]
  const mergedOrder: string[] = []
  for (const k of existingOrder) {
    if (known.includes(k) && !mergedOrder.includes(k)) mergedOrder.push(k)
  }
  for (const k of known) {
    if (!mergedOrder.includes(k)) mergedOrder.push(k)
  }

  return {
    ...raw,
    personalInfo: {
      ...raw.personalInfo,
      extraDetails: raw.personalInfo?.extraDetails || [],
    },
    skills: {
      technical: raw.skills?.technical || [],
      soft: raw.skills?.soft || [],
      other: raw.skills?.other || [],
      aiSuggested: raw.skills?.aiSuggested || [],
      groups,
    },
    customSections: raw.customSections || [],
    achievements: raw.achievements || [],
    languages: raw.languages || [],
    certifications: raw.certifications || [],
    references: raw.references || [],
    theme: {
      ...DEFAULT_THEME,
      ...raw.theme,
      sectionOrder: mergedOrder,
    },
  }
}

export const EditorPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  // CV Data State
  const [cvData, setCvData] = useState<CVData>(() => normalizeLoadedCV(SAMPLE_CV_EN))

  // Independent expanded sections state (does NOT auto-collapse previous sections!)
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    personal: true,
    summary: true,
    experience: true,
    education: true,
    projects: true,
    skills: true,
    certifications: true,
    languages: true,
    achievements: true,
    references: true,
  })

  const [saveStatus, setSaveStatus] = useState<string>('Saved to browser')
  const [isSavingCloud, setIsSavingCloud] = useState<boolean>(false)
  const [saveNotification, setSaveNotification] = useState<{
    message: string
    type: 'success' | 'error' | 'info'
  } | null>(null)
  const getFitZoom = () => {
    if (typeof window === 'undefined') return 0.82
    if (window.innerWidth < 640) {
      return Math.max(0.36, Number(((window.innerWidth - 48) / 794).toFixed(2)))
    }
    if (window.innerWidth < 1024) {
      return Math.max(0.55, Number(((window.innerWidth - 80) / 794).toFixed(2)))
    }
    return 0.82
  }
  const [zoomLevel, setZoomLevel] = useState<number>(getFitZoom)
  const [pageCount, setPageCount] = useState<number>(1)
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit')

  // Modals state
  const [showTemplateModal, setShowTemplateModal] = useState(false)
  const [showFullscreenPreview, setShowFullscreenPreview] = useState(false)
  const [showPdfModal, setShowPdfModal] = useState(false)

  // Per-skill-group input text state
  const [skillInputByGroup, setSkillInputByGroup] = useState<Record<string, string>>({})
  // Per-project technologies raw draft state (preserves spaces & commas while typing)
  const [techInputByProject, setTechInputByProject] = useState<Record<string, string>>({})

  // Add New Section ("Other" category) state
  const [showAddSectionForm, setShowAddSectionForm] = useState(false)
  const [newSectionCategory, setNewSectionCategory] = useState<'other'>('other')
  const [newSectionTitle, setNewSectionTitle] = useState('')

  // Load existing CV
  useEffect(() => {
    StorageService.getGuestCV().then((cv) => {
      const normalized = normalizeLoadedCV(cv)
      setCvData(normalized)
      // Ensure any custom sections start expanded
      if (normalized.customSections?.length) {
        setExpandedSections((prev) => {
          const next = { ...prev }
          for (const cs of normalized.customSections) {
            if (next[`custom:${cs.id}`] === undefined) {
              next[`custom:${cs.id}`] = true
            }
          }
          return next
        })
      }
    })
  }, [])

  // Check if returning from Save & Login/Register flow
  useEffect(() => {
    if (searchParams.get('saved') === 'true') {
      setSaveStatus('Saved to account')
      setSaveNotification({
        message: 'Your CV has been saved to your account successfully!',
        type: 'success',
      })
      const nextParams = new URLSearchParams(searchParams)
      nextParams.delete('saved')
      setSearchParams(nextParams, { replace: true })
      setTimeout(() => setSaveNotification(null), 4000)
    }
  }, [searchParams, setSearchParams])

  // Auto-save debounced to IndexedDB
  useEffect(() => {
    setSaveStatus('Saving...')
    const timer = setTimeout(async () => {
      await StorageService.saveGuestCV(cvData)
      setSaveStatus(localStorage.getItem('smartcv_access_token') ? 'Saved locally & in cloud' : 'Saved to browser')
    }, 800)
    return () => clearTimeout(timer)
  }, [cvData])

  // Toggle single section independently
  const toggleSection = (key: string) => {
    setExpandedSections((prev) => ({
      ...prev,
      [key]: !(prev[key] ?? true),
    }))
  }

  // Move section up or down in sectionOrder
  const moveSection = (key: string, direction: 'up' | 'down') => {
    setCvData((prev) => {
      const order = [...(prev.theme?.sectionOrder || DEFAULT_BODY_SECTION_ORDER)]
      const idx = order.indexOf(key)
      if (idx === -1) return prev
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (targetIdx < 0 || targetIdx >= order.length) return prev
      const temp = order[idx]
      order[idx] = order[targetIdx]
      order[targetIdx] = temp
      return {
        ...prev,
        theme: { ...prev.theme, sectionOrder: order },
      }
    })
  }

  // Save CV Handler
  const handleSaveCV = async () => {
    const token = localStorage.getItem('smartcv_access_token')
    if (!token) {
      await StorageService.saveGuestCV(cvData)
      sessionStorage.setItem('smartcv_pending_save_intent', 'true')
      sessionStorage.setItem('smartcv_pending_cv_title', cvData.title || 'My CV')
      navigate('/login?redirect=editor&action=save')
      return
    }

    setIsSavingCloud(true)
    try {
      const saved = await ApiService.saveCloudCV(cvData)
      if (saved && saved.id) {
        setCvData((prev) => ({ ...prev, id: saved.id }))
        await StorageService.saveGuestCV({ ...cvData, id: saved.id })
      }
      setSaveStatus('Saved to account')
      setSaveNotification({
        message: 'CV saved to your account successfully!',
        type: 'success',
      })
      setTimeout(() => setSaveNotification(null), 3500)
    } catch (err: any) {
      setSaveNotification({
        message: err.message || 'Failed to save CV to cloud.',
        type: 'error',
      })
      setTimeout(() => setSaveNotification(null), 4000)
    } finally {
      setIsSavingCloud(false)
    }
  }

  // Helpers for updating CV fields
  const updatePersonalInfo = (field: string, value: string) => {
    setCvData((prev) => ({
      ...prev,
      personalInfo: { ...prev.personalInfo, [field]: value },
    }))
  }

  const updateTheme = (field: string, value: any) => {
    setCvData((prev) => ({
      ...prev,
      theme: { ...prev.theme, [field]: value },
    }))
  }

  // Sync legacy technical/soft arrays whenever skill groups update
  const updateSkillGroups = (nextGroups: SkillGroupItem[]) => {
    const techGroup = nextGroups.find((g) => g.category.toLowerCase().includes('tech'))
    const softGroup = nextGroups.find((g) => g.category.toLowerCase().includes('soft'))
    const otherItems = nextGroups
      .filter((g) => g !== techGroup && g !== softGroup)
      .flatMap((g) => g.items)

    setCvData((prev) => ({
      ...prev,
      skills: {
        ...prev.skills,
        groups: nextGroups,
        technical: techGroup ? techGroup.items : otherItems,
        soft: softGroup ? softGroup.items : [],
        other: techGroup || softGroup ? otherItems : [],
      },
    }))
  }

  const handleAddSkillCategory = () => {
    const groups = cvData.skills.groups || []
    const newGroup: SkillGroupItem = {
      id: `sg-${Date.now()}`,
      category: '',
      items: [],
    }
    updateSkillGroups([...groups, newGroup])
  }

  const handleAddSkillToGroup = (groupId: string) => {
    const val = (skillInputByGroup[groupId] || '').trim()
    if (!val) return
    const groups = cvData.skills.groups || []
    const next = groups.map((g) =>
      g.id === groupId && !g.items.includes(val) ? { ...g, items: [...g.items, val] } : g
    )
    updateSkillGroups(next)
    setSkillInputByGroup((prev) => ({ ...prev, [groupId]: '' }))
  }

  const handleRemoveSkillFromGroup = (groupId: string, skillIdx: number) => {
    const groups = cvData.skills.groups || []
    const next = groups.map((g) =>
      g.id === groupId ? { ...g, items: g.items.filter((_, i) => i !== skillIdx) } : g
    )
    updateSkillGroups(next)
  }

  const handleRemoveSkillGroup = (groupId: string) => {
    const groups = cvData.skills.groups || []
    updateSkillGroups(groups.filter((g) => g.id !== groupId))
  }

  // Custom "Other" Section Creators
  const handleAddCustomSection = () => {
    const heading = newSectionTitle.trim()
    if (!heading) return
    const id = `sec-${Date.now()}`
    const newSec = {
      id,
      category: newSectionCategory,
      heading,
      items: [
        {
          id: `csi-${Date.now()}`,
          title: '',
          startDate: '',
          endDate: '',
          current: false,
          description: '',
          link: '',
        },
      ],
    }
    const sectionKey = `custom:${id}`
    setCvData((prev) => ({
      ...prev,
      customSections: [...(prev.customSections || []), newSec],
      theme: {
        ...prev.theme,
        sectionOrder: [...(prev.theme?.sectionOrder || DEFAULT_BODY_SECTION_ORDER), sectionKey],
      },
    }))
    setExpandedSections((prev) => ({ ...prev, [sectionKey]: true }))
    setNewSectionTitle('')
    setShowAddSectionForm(false)
  }

  const handleDeleteCustomSection = (sectionId: string) => {
    const sectionKey = `custom:${sectionId}`
    setCvData((prev) => ({
      ...prev,
      customSections: (prev.customSections || []).filter((s) => s.id !== sectionId),
      theme: {
        ...prev.theme,
        sectionOrder: (prev.theme?.sectionOrder || []).filter((k) => k !== sectionKey),
      },
    }))
  }

  // Export PDF (Direct file download with chosen name & selected template)
  const handleExportPDF = () => {
    setShowPdfModal(true)
  }

  const colorPalettes = [
    { name: 'Navy', hex: '#1e3a8a' },
    { name: 'Blue', hex: '#2563eb' },
    { name: 'Teal', hex: '#0d9488' },
    { name: 'Indigo', hex: '#6366f1' },
    { name: 'Purple', hex: '#8b5cf6' },
    { name: 'Emerald', hex: '#059669' },
    { name: 'Amber', hex: '#b45309' },
    { name: 'Slate', hex: '#0f172a' },
  ]

  // Reusable Section Accordion Wrapper with Move Up / Move Down
  const renderReorderableAccordion = (
    sectionKey: string,
    title: string,
    icon: React.ReactNode,
    body: React.ReactNode,
    extraHeaderAction?: React.ReactNode
  ) => {
    const order = cvData.theme?.sectionOrder || DEFAULT_BODY_SECTION_ORDER
    const idx = order.indexOf(sectionKey)
    const isFirst = idx <= 0
    const isLast = idx === -1 || idx >= order.length - 1
    const isOpen = expandedSections[sectionKey] ?? true

    return (
      <div key={sectionKey} className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div
          onClick={() => toggleSection(sectionKey)}
          className="w-full p-4 flex justify-between items-center text-left font-bold text-slate-900 hover:bg-slate-50 text-xs sm:text-sm cursor-pointer select-none"
        >
          <span className="flex items-center gap-2 min-w-0 truncate">
            {icon}
            <span className="truncate">{title}</span>
          </span>

          <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
            {extraHeaderAction}
            <button
              type="button"
              disabled={isFirst}
              onClick={() => moveSection(sectionKey, 'up')}
              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Move section up"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={isLast}
              onClick={() => moveSection(sectionKey, 'down')}
              className="p-1 rounded-md text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 disabled:opacity-30 disabled:pointer-events-none transition-colors"
              title="Move section down"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => toggleSection(sectionKey)}
              className="p-1 rounded-md text-slate-500 hover:text-slate-800"
              title={isOpen ? 'Collapse section' : 'Expand section'}
            >
              {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {isOpen && <div className="p-4 pt-3 border-t border-slate-100 text-xs">{body}</div>}
      </div>
    )
  }

  // Body Sections Map (ordered dynamically by cvData.theme.sectionOrder)
  const renderOrderedBodySections = () => {
    const order = cvData.theme?.sectionOrder || DEFAULT_BODY_SECTION_ORDER

    return order.map((key) => {
      if (key === 'summary') {
        return renderReorderableAccordion(
          'summary',
          t('editor.summary'),
          <FileText className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-2">
            <label className="text-[11px] font-semibold text-slate-500 block">
              Personal Introduction & Career Objective
            </label>
            <textarea
              value={cvData.summary}
              onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
              rows={4}
              placeholder="Write a brief overview of your background, key strengths, and career goals..."
              className="w-full p-3 rounded-xl border border-slate-300 leading-relaxed text-slate-800"
            />
          </div>
        )
      }

      if (key === 'experience') {
        return renderReorderableAccordion(
          'experience',
          `${t('editor.experience')} (${cvData.experience.length})`,
          <Briefcase className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {cvData.experience.map((exp, idx) => (
              <div key={exp.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Experience #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        experience: cvData.experience.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete experience"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Job Title</label>
                    <input
                      type="text"
                      value={exp.role}
                      placeholder="e.g. Software Engineer"
                      onChange={(e) => {
                        const updated = [...cvData.experience]
                        updated[idx] = { ...updated[idx], role: e.target.value }
                        setCvData({ ...cvData, experience: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Company</label>
                    <input
                      type="text"
                      value={exp.company}
                      placeholder="e.g. Acme Tech Pvt Ltd"
                      onChange={(e) => {
                        const updated = [...cvData.experience]
                        updated[idx] = { ...updated[idx], company: e.target.value }
                        setCvData({ ...cvData, experience: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Start Date</label>
                    <input
                      type="date"
                      value={/^\d{4}-\d{2}-\d{2}$/.test(exp.startDate) ? exp.startDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.experience]
                        updated[idx] = { ...updated[idx], startDate: e.target.value }
                        setCvData({ ...cvData, experience: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                    {exp.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.startDate) && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Current: {exp.startDate}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-semibold text-slate-500">End Date</label>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!exp.current}
                          onChange={(e) => {
                            const updated = [...cvData.experience]
                            updated[idx] = {
                              ...updated[idx],
                              current: e.target.checked,
                              endDate: e.target.checked ? 'Present' : '',
                            }
                            setCvData({ ...cvData, experience: updated })
                          }}
                          className="rounded text-indigo-600"
                        />
                        <span>Present</span>
                      </label>
                    </div>
                    <input
                      type="date"
                      disabled={!!exp.current}
                      value={!exp.current && /^\d{4}-\d{2}-\d{2}$/.test(exp.endDate) ? exp.endDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.experience]
                        updated[idx] = { ...updated[idx], endDate: e.target.value, current: false }
                        setCvData({ ...cvData, experience: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                    {!exp.current && exp.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(exp.endDate) && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Current: {exp.endDate}</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Responsibilities (One per line)
                  </label>
                  <textarea
                    rows={3}
                    value={exp.responsibilities?.join('\n') || ''}
                    placeholder="Enter each responsibility on a new line..."
                    onChange={(e) => {
                      const updated = [...cvData.experience]
                      updated[idx] = { ...updated[idx], responsibilities: e.target.value.split('\n') }
                      setCvData({ ...cvData, experience: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  experience: [
                    ...cvData.experience,
                    {
                      id: `exp-${Date.now()}`,
                      company: '',
                      role: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      responsibilities: [],
                    },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Work Experience</span>
            </button>
          </div>
        )
      }

      if (key === 'education') {
        return renderReorderableAccordion(
          'education',
          `${t('editor.education')} (${cvData.education.length})`,
          <GraduationCap className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {cvData.education.map((edu, idx) => (
              <div key={edu.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Education #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        education: cvData.education.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete education"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Degree / Qualification</label>
                    <input
                      type="text"
                      value={edu.degree}
                      placeholder="e.g. Bachelor of Science"
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], degree: e.target.value }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Institution</label>
                    <input
                      type="text"
                      value={edu.institution}
                      placeholder="e.g. University of Colombo"
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], institution: e.target.value }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Field of Study</label>
                    <input
                      type="text"
                      value={edu.field}
                      placeholder="e.g. Computer Science"
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], field: e.target.value }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Grade / GPA (Optional)</label>
                    <input
                      type="text"
                      value={edu.grade || ''}
                      placeholder="e.g. First Class (GPA 3.8)"
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], grade: e.target.value }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Start Date</label>
                    <input
                      type="date"
                      value={/^\d{4}-\d{2}-\d{2}$/.test(edu.startDate) ? edu.startDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], startDate: e.target.value }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                    {edu.startDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.startDate) && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Current: {edu.startDate}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-semibold text-slate-500">End Date</label>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!edu.current}
                          onChange={(e) => {
                            const updated = [...cvData.education]
                            updated[idx] = {
                              ...updated[idx],
                              current: e.target.checked,
                              endDate: e.target.checked ? 'Present' : '',
                            }
                            setCvData({ ...cvData, education: updated })
                          }}
                          className="rounded text-indigo-600"
                        />
                        <span>Present</span>
                      </label>
                    </div>
                    <input
                      type="date"
                      disabled={!!edu.current}
                      value={!edu.current && /^\d{4}-\d{2}-\d{2}$/.test(edu.endDate) ? edu.endDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.education]
                        updated[idx] = { ...updated[idx], endDate: e.target.value, current: false }
                        setCvData({ ...cvData, education: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                    {!edu.current && edu.endDate && !/^\d{4}-\d{2}-\d{2}$/.test(edu.endDate) && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Current: {edu.endDate}</span>
                    )}
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Description (Optional)</label>
                  <textarea
                    rows={2}
                    value={edu.description || ''}
                    placeholder="Relevant coursework, honors, or thesis details..."
                    onChange={(e) => {
                      const updated = [...cvData.education]
                      updated[idx] = { ...updated[idx], description: e.target.value }
                      setCvData({ ...cvData, education: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  education: [
                    ...cvData.education,
                    {
                      id: `edu-${Date.now()}`,
                      degree: '',
                      field: '',
                      institution: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      grade: '',
                      description: '',
                    },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Education Record</span>
            </button>
          </div>
        )
      }

      if (key === 'projects') {
        return renderReorderableAccordion(
          'projects',
          `${t('editor.projects')} (${cvData.projects.length})`,
          <FileCode2 className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {cvData.projects.map((proj, idx) => (
              <div key={proj.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Project #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        projects: cvData.projects.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete project"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Project Name</label>
                  <input
                    type="text"
                    value={proj.name}
                    placeholder="e.g. E-Commerce Web Application"
                    onChange={(e) => {
                      const updated = [...cvData.projects]
                      updated[idx] = { ...updated[idx], name: e.target.value }
                      setCvData({ ...cvData, projects: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Project Link (Optional)</label>
                  <input
                    type="url"
                    value={proj.projectUrl || ''}
                    placeholder="https://github.com/username/project"
                    onChange={(e) => {
                      const updated = [...cvData.projects]
                      updated[idx] = { ...updated[idx], projectUrl: e.target.value }
                      setCvData({ ...cvData, projects: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Start Date (Optional)</label>
                    <input
                      type="date"
                      value={proj.startDate && /^\d{4}-\d{2}-\d{2}$/.test(proj.startDate) ? proj.startDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.projects]
                        updated[idx] = { ...updated[idx], startDate: e.target.value }
                        setCvData({ ...cvData, projects: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-semibold text-slate-500">End Date (Optional)</label>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!proj.current}
                          onChange={(e) => {
                            const updated = [...cvData.projects]
                            updated[idx] = {
                              ...updated[idx],
                              current: e.target.checked,
                              endDate: e.target.checked ? 'Present' : '',
                            }
                            setCvData({ ...cvData, projects: updated })
                          }}
                          className="rounded text-indigo-600"
                        />
                        <span>Ongoing</span>
                      </label>
                    </div>
                    <input
                      type="date"
                      disabled={!!proj.current}
                      value={!proj.current && proj.endDate && /^\d{4}-\d{2}-\d{2}$/.test(proj.endDate) ? proj.endDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.projects]
                        updated[idx] = { ...updated[idx], endDate: e.target.value, current: false }
                        setCvData({ ...cvData, projects: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Description (Press Enter for line breaks)
                  </label>
                  <textarea
                    rows={3}
                    value={proj.description}
                    placeholder="Describe what you built, your role, and key outcomes..."
                    onChange={(e) => {
                      const updated = [...cvData.projects]
                      updated[idx] = { ...updated[idx], description: e.target.value }
                      setCvData({ ...cvData, projects: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Technologies Used (comma separated)
                  </label>
                  <input
                    type="text"
                    value={techInputByProject[proj.id] ?? (proj.technologies?.join(', ') || '')}
                    placeholder="e.g. React, TypeScript, Python"
                    onChange={(e) => {
                      const rawVal = e.target.value
                      setTechInputByProject((prev) => ({ ...prev, [proj.id]: rawVal }))
                      const updated = [...cvData.projects]
                      updated[idx] = {
                        ...updated[idx],
                        technologies: rawVal.split(',').map((s) => s.trim()).filter(Boolean),
                      }
                      setCvData({ ...cvData, projects: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  projects: [
                    ...cvData.projects,
                    {
                      id: `proj-${Date.now()}`,
                      name: '',
                      description: '',
                      technologies: [],
                      projectUrl: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                    },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Project</span>
            </button>
          </div>
        )
      }

      if (key === 'skills') {
        const groups = cvData.skills.groups || []
        const totalSkillsCount = groups.reduce((acc, g) => acc + g.items.length, 0)

        return renderReorderableAccordion(
          'skills',
          `${t('editor.skills')} (${totalSkillsCount})`,
          <Wrench className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {/* Existing Skill Groups */}
            {groups.map((group) => (
              <div key={group.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={group.category}
                    placeholder="Skill Category (Optional, e.g. Frameworks, Soft Skills)"
                    onChange={(e) => {
                      const next = groups.map((g) =>
                        g.id === group.id ? { ...g, category: e.target.value } : g
                      )
                      updateSkillGroups(next)
                    }}
                    className="flex-1 p-2 bg-white rounded-lg border border-slate-300 font-semibold text-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveSkillGroup(group.id)}
                    className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                    title="Remove skill category"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Add Skill One by One */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInputByGroup[group.id] || ''}
                    placeholder="Type a skill and press Enter or click Add..."
                    onChange={(e) =>
                      setSkillInputByGroup((prev) => ({ ...prev, [group.id]: e.target.value }))
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        handleAddSkillToGroup(group.id)
                      }
                    }}
                    className="flex-1 p-2 bg-white rounded-lg border border-slate-300"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddSkillToGroup(group.id)}
                    className="px-3 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shrink-0"
                  >
                    Add
                  </button>
                </div>

                {/* Skill Chips */}
                {group.items.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {group.items.map((skill, sIdx) => (
                      <span
                        key={sIdx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-300 text-slate-800 font-medium text-[11px]"
                      >
                        <span>{skill}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveSkillFromGroup(group.id, sIdx)}
                          className="text-slate-400 hover:text-red-500"
                          title="Remove skill"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* Add New Skill Category Button */}
            <div className="pt-1">
              <button
                type="button"
                onClick={handleAddSkillCategory}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Skill Category</span>
              </button>
            </div>
          </div>
        )
      }

      if (key === 'certifications') {
        return renderReorderableAccordion(
          'certifications',
          `Certifications (${cvData.certifications.length})`,
          <Award className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {cvData.certifications.map((c, idx) => (
              <div key={c.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Certification #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        certifications: cvData.certifications.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete certification"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Title</label>
                    <input
                      type="text"
                      value={c.name}
                      placeholder="e.g. AWS Certified Developer"
                      onChange={(e) => {
                        const updated = [...cvData.certifications]
                        updated[idx] = { ...updated[idx], name: e.target.value }
                        setCvData({ ...cvData, certifications: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Organization</label>
                    <input
                      type="text"
                      value={c.issuer}
                      placeholder="e.g. Amazon Web Services"
                      onChange={(e) => {
                        const updated = [...cvData.certifications]
                        updated[idx] = { ...updated[idx], issuer: e.target.value }
                        setCvData({ ...cvData, certifications: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Issue Date (Optional)</label>
                    <input
                      type="date"
                      value={c.date && /^\d{4}-\d{2}-\d{2}$/.test(c.date) ? c.date : ''}
                      onChange={(e) => {
                        const updated = [...cvData.certifications]
                        updated[idx] = { ...updated[idx], date: e.target.value }
                        setCvData({ ...cvData, certifications: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                    {c.date && !/^\d{4}-\d{2}-\d{2}$/.test(c.date) && (
                      <span className="text-[10px] text-slate-500 mt-0.5 block">Current: {c.date}</span>
                    )}
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Link (Optional)</label>
                    <input
                      type="url"
                      value={c.url || ''}
                      placeholder="https://credential-url.com"
                      onChange={(e) => {
                        const updated = [...cvData.certifications]
                        updated[idx] = { ...updated[idx], url: e.target.value }
                        setCvData({ ...cvData, certifications: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Description (Optional)</label>
                  <textarea
                    rows={2}
                    value={c.description || ''}
                    placeholder="Brief details about this certification..."
                    onChange={(e) => {
                      const updated = [...cvData.certifications]
                      updated[idx] = { ...updated[idx], description: e.target.value }
                      setCvData({ ...cvData, certifications: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  certifications: [
                    ...cvData.certifications,
                    { id: `cert-${Date.now()}`, name: '', issuer: '', date: '', description: '', url: '' },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Certification</span>
            </button>
          </div>
        )
      }

      if (key === 'languages') {
        return renderReorderableAccordion(
          'languages',
          `Languages (${cvData.languages.length})`,
          <LanguagesIcon className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-3">
            {cvData.languages.map((lang, idx) => (
              <div key={lang.id} className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <input
                  type="text"
                  value={lang.language}
                  placeholder="Language (e.g. English, French)"
                  onChange={(e) => {
                    const updated = [...cvData.languages]
                    updated[idx] = { ...updated[idx], language: e.target.value }
                    setCvData({ ...cvData, languages: updated })
                  }}
                  className="flex-1 p-2 bg-white rounded-lg border border-slate-300"
                />
                <select
                  value={LANGUAGE_PROFICIENCY_OPTIONS.includes(lang.proficiency) ? lang.proficiency : 'Fluent'}
                  onChange={(e) => {
                    const updated = [...cvData.languages]
                    updated[idx] = { ...updated[idx], proficiency: e.target.value }
                    setCvData({ ...cvData, languages: updated })
                  }}
                  className="sm:w-48 p-2 bg-white rounded-lg border border-slate-300 font-medium text-slate-800"
                >
                  {LANGUAGE_PROFICIENCY_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
                <button
                  onClick={() =>
                    setCvData({
                      ...cvData,
                      languages: cvData.languages.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-2 text-red-500 hover:text-red-700 self-end sm:self-auto"
                  title="Delete language"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}

            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  languages: [
                    ...cvData.languages,
                    { id: `lang-${Date.now()}`, language: '', proficiency: 'Fluent' },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Language</span>
            </button>
          </div>
        )
      }

      if (key === 'achievements') {
        return renderReorderableAccordion(
          'achievements',
          `Achievements (${cvData.achievements.length})`,
          <Trophy className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-3">
            {cvData.achievements.map((ach, idx) => (
              <div key={ach.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Achievement #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        achievements: cvData.achievements.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete achievement"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={ach.title}
                    placeholder="Achievement title"
                    onChange={(e) => {
                      const updated = [...cvData.achievements]
                      updated[idx] = { ...updated[idx], title: e.target.value }
                      setCvData({ ...cvData, achievements: updated })
                    }}
                    className="p-2 bg-white rounded border border-slate-300"
                  />
                  <input
                    type="date"
                    value={ach.date && /^\d{4}-\d{2}-\d{2}$/.test(ach.date) ? ach.date : ''}
                    onChange={(e) => {
                      const updated = [...cvData.achievements]
                      updated[idx] = { ...updated[idx], date: e.target.value }
                      setCvData({ ...cvData, achievements: updated })
                    }}
                    className="p-2 bg-white rounded border border-slate-300"
                  />
                </div>
                <textarea
                  rows={2}
                  value={ach.description}
                  placeholder="Description (optional)..."
                  onChange={(e) => {
                    const updated = [...cvData.achievements]
                    updated[idx] = { ...updated[idx], description: e.target.value }
                    setCvData({ ...cvData, achievements: updated })
                  }}
                  className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                />
                <input
                  type="url"
                  value={ach.link || ''}
                  placeholder="Link (optional, e.g. https://...)"
                  onChange={(e) => {
                    const updated = [...cvData.achievements]
                    updated[idx] = { ...updated[idx], link: e.target.value }
                    setCvData({ ...cvData, achievements: updated })
                  }}
                  className="w-full p-2 bg-white rounded border border-slate-300"
                />
              </div>
            ))}
            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  achievements: [
                    ...cvData.achievements,
                    { id: `ach-${Date.now()}`, title: '', date: '', description: '', link: '' },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Achievement</span>
            </button>
          </div>
        )
      }

      if (key === 'references') {
        return renderReorderableAccordion(
          'references',
          `References (${cvData.references.length})`,
          <Users className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-3">
            {cvData.references.map((r, idx) => (
              <div key={r.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2.5">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Referee #{idx + 1}</span>
                  <button
                    onClick={() =>
                      setCvData({
                        ...cvData,
                        references: cvData.references.filter((_, i) => i !== idx),
                      })
                    }
                    className="text-red-500 hover:text-red-700"
                    title="Delete referee"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <input
                  type="text"
                  value={r.name}
                  placeholder="Referee Name"
                  onChange={(e) => {
                    const updated = [...cvData.references]
                    updated[idx] = { ...updated[idx], name: e.target.value }
                    setCvData({ ...cvData, references: updated })
                  }}
                  className="w-full p-2 bg-white rounded border border-slate-300"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={r.position}
                    placeholder="Designation / Position"
                    onChange={(e) => {
                      const updated = [...cvData.references]
                      updated[idx] = { ...updated[idx], position: e.target.value }
                      setCvData({ ...cvData, references: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                  <input
                    type="text"
                    value={r.organization}
                    placeholder="Organization"
                    onChange={(e) => {
                      const updated = [...cvData.references]
                      updated[idx] = { ...updated[idx], organization: e.target.value }
                      setCvData({ ...cvData, references: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                  <input
                    type="email"
                    value={r.email || ''}
                    placeholder="Email (optional)"
                    onChange={(e) => {
                      const updated = [...cvData.references]
                      updated[idx] = { ...updated[idx], email: e.target.value }
                      setCvData({ ...cvData, references: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                  <input
                    type="text"
                    value={r.phone || ''}
                    placeholder="Phone (optional)"
                    onChange={(e) => {
                      const updated = [...cvData.references]
                      updated[idx] = { ...updated[idx], phone: e.target.value }
                      setCvData({ ...cvData, references: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>
              </div>
            ))}
            <button
              onClick={() =>
                setCvData({
                  ...cvData,
                  references: [
                    ...cvData.references,
                    { id: `r-${Date.now()}`, name: '', position: '', organization: '', email: '', phone: '' },
                  ],
                })
              }
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Reference</span>
            </button>
          </div>
        )
      }

      if (key.startsWith('custom:')) {
        const secId = key.replace('custom:', '')
        const secIdx = (cvData.customSections || []).findIndex((cs) => cs.id === secId)
        if (secIdx === -1) return null
        const section = cvData.customSections[secIdx]

        return renderReorderableAccordion(
          key,
          `${section.heading} (${section.items.length})`,
          <FolderPlus className="w-4 h-4 text-indigo-600 shrink-0" />,
          <div className="space-y-4">
            {/* Editable Section Title */}
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Section Title</label>
              <input
                type="text"
                value={section.heading}
                onChange={(e) => {
                  const updated = [...cvData.customSections]
                  updated[secIdx] = { ...updated[secIdx], heading: e.target.value }
                  setCvData({ ...cvData, customSections: updated })
                }}
                className="w-full p-2 bg-white rounded-lg border border-slate-300 font-semibold"
              />
            </div>

            {section.items.map((item, iIdx) => (
              <div key={item.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-bold text-slate-800">Entry #{iIdx + 1}</span>
                  <button
                    onClick={() => {
                      const updated = [...cvData.customSections]
                      updated[secIdx] = {
                        ...updated[secIdx],
                        items: updated[secIdx].items.filter((_, i) => i !== iIdx),
                      }
                      setCvData({ ...cvData, customSections: updated })
                    }}
                    className="text-red-500 hover:text-red-700"
                    title="Delete entry"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={item.title}
                    placeholder="Entry title (mandatory)"
                    onChange={(e) => {
                      const updated = [...cvData.customSections]
                      const nextItems = [...updated[secIdx].items]
                      nextItems[iIdx] = { ...nextItems[iIdx], title: e.target.value }
                      updated[secIdx] = { ...updated[secIdx], items: nextItems }
                      setCvData({ ...cvData, customSections: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">From Date (Optional)</label>
                    <input
                      type="date"
                      value={item.startDate && /^\d{4}-\d{2}-\d{2}$/.test(item.startDate) ? item.startDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.customSections]
                        const nextItems = [...updated[secIdx].items]
                        nextItems[iIdx] = { ...nextItems[iIdx], startDate: e.target.value }
                        updated[secIdx] = { ...updated[secIdx], items: nextItems }
                        setCvData({ ...cvData, customSections: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <label className="text-[11px] font-semibold text-slate-500">To Date (Optional)</label>
                      <label className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-700 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={!!item.current}
                          onChange={(e) => {
                            const updated = [...cvData.customSections]
                            const nextItems = [...updated[secIdx].items]
                            nextItems[iIdx] = {
                              ...nextItems[iIdx],
                              current: e.target.checked,
                              endDate: e.target.checked ? 'Present' : '',
                            }
                            updated[secIdx] = { ...updated[secIdx], items: nextItems }
                            setCvData({ ...cvData, customSections: updated })
                          }}
                          className="rounded text-indigo-600"
                        />
                        <span>Ongoing</span>
                      </label>
                    </div>
                    <input
                      type="date"
                      disabled={!!item.current}
                      value={!item.current && item.endDate && /^\d{4}-\d{2}-\d{2}$/.test(item.endDate) ? item.endDate : ''}
                      onChange={(e) => {
                        const updated = [...cvData.customSections]
                        const nextItems = [...updated[secIdx].items]
                        nextItems[iIdx] = { ...nextItems[iIdx], endDate: e.target.value, current: false }
                        updated[secIdx] = { ...updated[secIdx], items: nextItems }
                        setCvData({ ...cvData, customSections: updated })
                      }}
                      className="w-full p-2 bg-white rounded border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={item.description || ''}
                    placeholder="Details (press Enter for line breaks)..."
                    onChange={(e) => {
                      const updated = [...cvData.customSections]
                      const nextItems = [...updated[secIdx].items]
                      nextItems[iIdx] = { ...nextItems[iIdx], description: e.target.value }
                      updated[secIdx] = { ...updated[secIdx], items: nextItems }
                      setCvData({ ...cvData, customSections: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300 leading-relaxed"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Link (Optional)</label>
                  <input
                    type="url"
                    value={item.link || ''}
                    placeholder="https://..."
                    onChange={(e) => {
                      const updated = [...cvData.customSections]
                      const nextItems = [...updated[secIdx].items]
                      nextItems[iIdx] = { ...nextItems[iIdx], link: e.target.value }
                      updated[secIdx] = { ...updated[secIdx], items: nextItems }
                      setCvData({ ...cvData, customSections: updated })
                    }}
                    className="w-full p-2 bg-white rounded border border-slate-300"
                  />
                </div>
              </div>
            ))}

            <button
              onClick={() => {
                const updated = [...cvData.customSections]
                updated[secIdx] = {
                  ...updated[secIdx],
                  items: [
                    ...updated[secIdx].items,
                    {
                      id: `csi-${Date.now()}`,
                      title: '',
                      startDate: '',
                      endDate: '',
                      current: false,
                      description: '',
                      link: '',
                    },
                  ],
                }
                setCvData({ ...cvData, customSections: updated })
              }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Entry</span>
            </button>
          </div>,
          <button
            type="button"
            onClick={() => handleDeleteCustomSection(section.id)}
            className="p-1 rounded-md text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors"
            title="Remove entire section"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        )
      }

      return null
    })
  }

  return (
    <div className="min-h-screen bg-slate-100/60 pb-12 print-reset">
      {/* Top Toolbar */}
      <div className="no-print sticky top-16 z-30 bg-white border-b border-slate-200 px-3 sm:px-8 py-2.5 flex flex-wrap justify-between items-center gap-2.5 shadow-xs">
        {/* Left: Title & Save Indicator */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 sm:flex-initial">
          <input
            type="text"
            value={cvData.title}
            onChange={(e) => setCvData({ ...cvData, title: e.target.value })}
            className="text-xs sm:text-sm font-bold text-slate-800 bg-transparent hover:bg-slate-50 focus:bg-white px-2 py-1 rounded border border-transparent focus:border-slate-300 outline-none min-w-0 flex-1 sm:flex-initial max-w-[160px] sm:max-w-[200px] truncate"
          />
          <span className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 shrink-0 whitespace-nowrap">
            <CheckCircle2 className="w-3 h-3" />
            <span className="hidden xs:inline">{saveStatus}</span>
            <span className="xs:hidden">{saveStatus === 'Saving...' ? 'Saving...' : 'Saved'}</span>
          </span>
        </div>

        {/* Right: Export & Template Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2 w-full sm:w-auto justify-end">
          <button
            onClick={() => setShowTemplateModal(true)}
            className="flex items-center justify-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-300 transition-colors"
          >
            <Layout className="w-3.5 h-3.5 text-indigo-600" />
            <span>Templates</span>
          </button>

          <button
            onClick={handleSaveCV}
            disabled={isSavingCloud}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-lg text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-sm transition-all"
            title="Save your CV to your account"
          >
            {isSavingCloud ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
            <span>{isSavingCloud ? 'Saving...' : 'Save CV'}</span>
          </button>

          <button
            onClick={handleExportPDF}
            className="flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
            title="Choose file name and download PDF directly"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download PDF</span>
          </button>
        </div>
      </div>

      {/* Mobile Switcher (Edit vs Preview) */}
      <div className="no-print lg:hidden p-2.5 sm:p-3 bg-white border-b border-slate-200 flex justify-center gap-2">
        <button
          onClick={() => setMobileTab('edit')}
          className={`flex-1 max-w-[180px] flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileTab === 'edit' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Edit Details</span>
        </button>
        <button
          onClick={() => setMobileTab('preview')}
          className={`flex-1 max-w-[180px] flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            mobileTab === 'preview' ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-700'
          }`}
        >
          <Eye className="w-3.5 h-3.5" />
          <span>Live Preview</span>
        </button>
      </div>

      {/* Main Split View */}
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 py-4 sm:py-6 print-reset">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start print-reset">
          {/* Left Column: Form Controls (5 cols on large screens) */}
          <div className={`no-print lg:col-span-5 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : 'block'}`}>
            {/* Customization Toolbar Pill */}
            <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-slate-900 border-b pb-2">
                <span className="flex items-center gap-1.5">
                  <Palette className="w-4 h-4 text-indigo-600" />
                  Styling & Accent Color
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  {TEMPLATES_LIST.find((t) => t.id === cvData.templateId)?.name}
                </span>
              </div>

              {/* Color Swatches */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-slate-500 font-medium">Color:</span>
                <div className="flex flex-wrap gap-1.5">
                  {colorPalettes.map((c) => (
                    <button
                      key={c.hex}
                      onClick={() => updateTheme('primaryColor', c.hex)}
                      className={`w-6 h-6 rounded-full border-2 transition-transform ${
                        cvData.theme.primaryColor === c.hex ? 'scale-110 border-slate-900 shadow-xs' : 'border-white'
                      }`}
                      style={{ backgroundColor: c.hex }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>

              {/* Font Family & Size Selectors */}
              <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Font Style</label>
                  <select
                    value={cvData.theme.fontFamily}
                    onChange={(e) => updateTheme('fontFamily', e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  >
                    <option value="Inter">Modern Sans (Inter)</option>
                    <option value="Merriweather">Elegant Serif (Merriweather)</option>
                    <option value="JetBrains Mono">Technical (Mono)</option>
                  </select>
                </div>
                <div>
                  <label className="text-[11px] font-semibold text-slate-500 block mb-1">Font Size</label>
                  <select
                    value={cvData.theme.fontSize}
                    onChange={(e) => updateTheme('fontSize', e.target.value)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-medium text-slate-800"
                  >
                    <option value="sm">Compact (Small)</option>
                    <option value="base">Standard (Normal)</option>
                    <option value="lg">Spacious (Large)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Personal Details (Always Header - Independent Expand/Collapse) */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
              <button
                onClick={() => toggleSection('personal')}
                className="w-full p-4 flex justify-between items-center text-left font-bold text-slate-900 hover:bg-slate-50 text-xs sm:text-sm"
              >
                <span className="flex items-center gap-2">
                  <FileCheck2 className="w-4 h-4 text-indigo-600" />
                  {t('editor.personal')}
                </span>
                {expandedSections['personal'] ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {expandedSections['personal'] && (
                <div className="p-4 pt-3 border-t border-slate-100 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.fullName')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.fullName}
                        onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.jobTitle')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.jobTitle}
                        onChange={(e) => updatePersonalInfo('jobTitle', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.email')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.email}
                        onChange={(e) => updatePersonalInfo('email', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.phone')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.phone}
                        onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.location')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.location}
                        onChange={(e) => updatePersonalInfo('location', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.linkedin')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.linkedin}
                        onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-[11px] font-semibold text-slate-500 block mb-1">{t('editor.portfolio')}</label>
                      <input
                        type="text"
                        value={cvData.personalInfo.portfolio}
                        onChange={(e) => updatePersonalInfo('portfolio', e.target.value)}
                        className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                      />
                    </div>
                    {(cvData.personalInfo.extraDetails || []).map((item, idx) => (
                      <div key={item.id} className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-12 gap-2 items-start">
                        <div className="sm:col-span-4">
                          <label className="text-[11px] font-semibold text-slate-500 block mb-1">Field Title</label>
                          <input
                            type="text"
                            value={item.title}
                            placeholder="e.g. GitHub, Behance"
                            onChange={(e) => {
                              const updated = [...(cvData.personalInfo.extraDetails || [])]
                              updated[idx] = { ...updated[idx], title: e.target.value }
                              setCvData((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, extraDetails: updated },
                              }))
                            }}
                            className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-800"
                          />
                        </div>
                        <div className="sm:col-span-7">
                          <label className="text-[11px] font-semibold text-slate-500 block mb-1">Link / Small Description</label>
                          <input
                            type="text"
                            value={item.description}
                            placeholder="e.g. github.com/username"
                            onChange={(e) => {
                              const updated = [...(cvData.personalInfo.extraDetails || [])]
                              updated[idx] = { ...updated[idx], description: e.target.value }
                              setCvData((prev) => ({
                                ...prev,
                                personalInfo: { ...prev.personalInfo, extraDetails: updated },
                              }))
                            }}
                            className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-800"
                          />
                        </div>
                        <div className="sm:col-span-1 sm:pt-6 flex justify-end">
                          <button
                            type="button"
                            onClick={() =>
                              setCvData((prev) => ({
                                ...prev,
                                personalInfo: {
                                  ...prev.personalInfo,
                                  extraDetails: (prev.personalInfo.extraDetails || []).filter((_, i) => i !== idx),
                                },
                              }))
                            }
                            className="p-2 text-red-500 hover:text-red-700 rounded-lg hover:bg-red-50"
                            title="Remove field"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    <div className="sm:col-span-2 pt-1">
                      <button
                        type="button"
                        onClick={() =>
                          setCvData((prev) => ({
                            ...prev,
                            personalInfo: {
                              ...prev.personalInfo,
                              extraDetails: [
                                ...(prev.personalInfo.extraDetails || []),
                                { id: `pd-${Date.now()}`, title: '', description: '' },
                              ],
                            },
                          }))
                        }
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add Link / Custom Field (e.g. GitHub)</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Reorderable Body Sections */}
            {renderOrderedBodySections()}

            {/* Add New Section ("Other" Category) */}
            <div className="bg-white rounded-2xl border-2 border-dashed border-indigo-200 p-4 space-y-3">
              {!showAddSectionForm ? (
                <button
                  type="button"
                  onClick={() => setShowAddSectionForm(true)}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 transition-colors"
                >
                  <FolderPlus className="w-4 h-4" />
                  <span>Add New Section</span>
                </button>
              ) : (
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-slate-900">Create New CV Section</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddSectionForm(false)
                        setNewSectionTitle('')
                      }}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">Category</label>
                    <select
                      value={newSectionCategory}
                      onChange={(e) => setNewSectionCategory(e.target.value as 'other')}
                      className="w-full p-2 bg-slate-50 rounded-lg border border-slate-300 font-semibold text-slate-800"
                    >
                      <option value="other">Other (Custom Section)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-slate-500 block mb-1">
                      Section Title <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={newSectionTitle}
                      placeholder="e.g. Volunteering, Publications, Extracurricular Activities"
                      onChange={(e) => setNewSectionTitle(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault()
                          handleAddCustomSection()
                        }
                      }}
                      className="w-full p-2.5 bg-white rounded-lg border border-slate-300 font-semibold text-slate-800"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setShowAddSectionForm(false)
                        setNewSectionTitle('')
                      }}
                      className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      disabled={!newSectionTitle.trim()}
                      onClick={handleAddCustomSection}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add to CV</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Sticky Multi-Page Live Preview (7 cols on large screens) */}
          <div className={`lg:col-span-7 lg:sticky lg:top-28 print-reset ${mobileTab === 'edit' ? 'hidden lg:block' : 'block'}`}>
            <div className="bg-slate-200/70 p-2.5 sm:p-4 rounded-2xl sm:rounded-3xl border border-slate-300/70 shadow-inner flex flex-col items-center print-reset">
              {/* Preview Zoom & Page Count Controls */}
              <div className="no-print w-full flex flex-wrap justify-between items-center gap-2 mb-3 px-1 sm:px-2 text-xs font-semibold text-slate-700">
                <div className="flex items-center gap-2">
                  <span className="flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-indigo-600" />
                    <span>A4 Live Preview</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white text-indigo-700 border border-slate-300">
                    {pageCount} {pageCount === 1 ? 'Page' : 'Pages'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <button
                    onClick={() => setZoomLevel(Math.max(0.35, Number((zoomLevel - 0.1).toFixed(2))))}
                    className="p-1 rounded bg-white hover:bg-slate-50 border border-slate-300"
                    title="Zoom out"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-[11px] font-mono min-w-[36px] text-center">{Math.round(zoomLevel * 100)}%</span>
                  <button
                    onClick={() => setZoomLevel(Math.min(1.2, Number((zoomLevel + 0.1).toFixed(2))))}
                    className="p-1 rounded bg-white hover:bg-slate-50 border border-slate-300"
                    title="Zoom in"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setZoomLevel(getFitZoom())}
                    className="px-2 py-1 rounded bg-white hover:bg-slate-50 border border-slate-300 text-[10px] font-bold text-slate-600"
                    title="Fit preview to screen"
                  >
                    Fit
                  </button>
                  <button
                    onClick={() => setShowFullscreenPreview(true)}
                    className="p-1 rounded bg-white hover:bg-slate-50 border border-slate-300"
                    title="Fullscreen preview"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Scrollable Multi-Page Rendered CV Container */}
              <div className="w-full max-h-[calc(100vh-12rem)] overflow-auto flex justify-center py-2 print-reset">
                <div className="print-reset shrink-0" style={{ zoom: zoomLevel }}>
                  <CVRenderer data={cvData} onPageCountChange={setPageCount} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL 1: Template Selection Gallery */}
      {showTemplateModal && (
        <div className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full max-h-[85vh] overflow-hidden flex flex-col shadow-2xl">
            <div className="p-5 border-b flex justify-between items-center">
              <div>
                <h3 className="text-base font-bold text-slate-900">Choose a CV Template</h3>
                <p className="text-xs text-slate-500">Switching templates preserves 100% of your data.</p>
              </div>
              <button onClick={() => setShowTemplateModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TEMPLATES_LIST.map((tpl) => (
                <div
                  key={tpl.id}
                  onClick={() => {
                    setCvData({ ...cvData, templateId: tpl.id })
                    setShowTemplateModal(false)
                  }}
                  className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                    cvData.templateId === tpl.id
                      ? 'border-indigo-600 bg-indigo-50/40 ring-2 ring-indigo-500/20'
                      : 'border-slate-200 hover:border-indigo-300 bg-slate-50/40'
                  }`}
                >
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-bold text-sm text-slate-900">{tpl.name}</span>
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-200 text-slate-700">
                      {tpl.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{tpl.description}</p>
                  <div className="text-[10px] text-indigo-700 font-semibold mt-2">Best for: {tpl.bestFor}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Fullscreen Preview */}
      {showFullscreenPreview && (
        <div className="no-print fixed inset-0 z-50 bg-black/80 flex flex-col items-center p-3 sm:p-4 overflow-y-auto">
          <div className="w-full max-w-4xl flex justify-between items-center py-2 text-white mb-2">
            <span className="font-bold text-xs sm:text-sm">Fullscreen A4 View ({pageCount} {pageCount === 1 ? 'Page' : 'Pages'})</span>
            <button
              onClick={() => setShowFullscreenPreview(false)}
              className="px-3 py-1 rounded bg-white/20 text-white hover:bg-white/30 text-xs font-bold"
            >
              Close
            </button>
          </div>
          <div className="w-full overflow-x-auto flex justify-center">
            <div
              className="shadow-2xl shrink-0"
              style={{
                zoom: typeof window !== 'undefined' && window.innerWidth < 830 ? Math.max(0.38, (window.innerWidth - 32) / 794) : 1,
              }}
            >
              <CVRenderer data={cvData} id="cv-fullscreen-preview" />
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Direct PDF Download with Custom Filename */}
      <DownloadPdfModal
        isOpen={showPdfModal}
        cvData={cvData}
        onClose={() => setShowPdfModal(false)}
        onDownloaded={(downloadedName) => {
          setSaveNotification({
            message: `Downloaded "${downloadedName}" successfully!`,
            type: 'success',
          })
          setTimeout(() => setSaveNotification(null), 3500)
        }}
      />

      {/* Floating Save Notification Toast */}
      {saveNotification && (
        <div className="no-print fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl border bg-white border-slate-200 text-slate-800 animate-in slide-in-from-bottom duration-200 sm:max-w-sm">
          {saveNotification.type === 'success' && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
          {saveNotification.type === 'error' && <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />}
          {saveNotification.type === 'info' && <CheckCircle2 className="w-5 h-5 text-indigo-600 shrink-0" />}
          <span className="text-xs font-semibold leading-snug">{saveNotification.message}</span>
          <button
            onClick={() => setSaveNotification(null)}
            className="ml-auto text-slate-400 hover:text-slate-600 p-1"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  )
}
