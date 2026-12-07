import React, { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { CheckCircle2, ArrowRight, Edit3, Sparkles, Layout, User, Briefcase, GraduationCap, Wrench } from 'lucide-react'
import { CVData, TemplateId } from '../types/cv'
import { StorageService } from '../services/storage'
import { TEMPLATES_LIST } from '../utils/defaults'

export const ReviewExtractedPage: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [cvData, setCvData] = useState<CVData | null>(null)
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>('modern-corporate')

  useEffect(() => {
    if (location.state && location.state.extractedCV) {
      setCvData(location.state.extractedCV)
      if (location.state.extractedCV.templateId) {
        setSelectedTemplate(location.state.extractedCV.templateId)
      }
    } else {
      // Load current guest CV from storage
      StorageService.getGuestCV().then((cv) => {
        setCvData(cv)
        if (cv.templateId) setSelectedTemplate(cv.templateId)
      })
    }
  }, [location])

  if (!cvData) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="text-xs font-semibold text-slate-500">Loading extracted data...</div>
      </div>
    )
  }

  const handleConfirmAndProceed = async () => {
    const finalized: CVData = {
      ...cvData,
      templateId: selectedTemplate,
    }
    await StorageService.saveGuestCV(finalized)
    navigate('/editor')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      {/* Header */}
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 inline-flex items-center gap-1.5">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
          Step 2: Review & Confirm Extracted Information
        </span>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight mt-3">
          Review Extracted CV Details
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
          Inspect and verify the extracted sections below. You can refine or edit everything in detail inside the live editor.
        </p>
      </div>

      {/* Template Selection Grid */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <Layout className="w-4 h-4 text-indigo-600" />
            <span>Select Your Starting Template</span>
          </h3>
          <span className="text-[11px] text-slate-500">You can change this anytime</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {TEMPLATES_LIST.map((tpl) => (
            <button
              key={tpl.id}
              onClick={() => setSelectedTemplate(tpl.id)}
              className={`p-3 rounded-xl border text-left transition-all ${
                selectedTemplate === tpl.id
                  ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-500/20'
                  : 'border-slate-200 hover:border-slate-300 bg-slate-50/50'
              }`}
            >
              <div className="text-xs font-bold text-slate-900 truncate">{tpl.name}</div>
              <div className="text-[10px] text-slate-500 mt-0.5">{tpl.category}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Review Cards */}
      <div className="space-y-4">
        {/* Personal Details */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <User className="w-4 h-4 text-indigo-600" />
              Personal Information
            </span>
            <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-2 py-0.5 rounded">
              Verified
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Full Name</label>
              <input
                type="text"
                value={cvData.personalInfo.fullName}
                onChange={(e) =>
                  setCvData({
                    ...cvData,
                    personalInfo: { ...cvData.personalInfo, fullName: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Professional Title</label>
              <input
                type="text"
                value={cvData.personalInfo.jobTitle}
                onChange={(e) =>
                  setCvData({
                    ...cvData,
                    personalInfo: { ...cvData.personalInfo, jobTitle: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-lg border border-slate-300 font-semibold text-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Email</label>
              <input
                type="text"
                value={cvData.personalInfo.email}
                onChange={(e) =>
                  setCvData({
                    ...cvData,
                    personalInfo: { ...cvData.personalInfo, email: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-900 text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold text-slate-500 block mb-1">Phone</label>
              <input
                type="text"
                value={cvData.personalInfo.phone}
                onChange={(e) =>
                  setCvData({
                    ...cvData,
                    personalInfo: { ...cvData.personalInfo, phone: e.target.value },
                  })
                }
                className="w-full p-2.5 rounded-lg border border-slate-300 text-slate-900 text-xs"
              />
            </div>
          </div>
        </div>

        {/* Professional Summary */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <div className="flex justify-between items-center border-b pb-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-indigo-600" />
              Professional Summary
            </span>
          </div>
          <textarea
            value={cvData.summary}
            onChange={(e) => setCvData({ ...cvData, summary: e.target.value })}
            rows={3}
            className="w-full p-3 rounded-lg border border-slate-300 text-xs text-slate-800 leading-relaxed"
          />
        </div>

        {/* Education Highlight */}
        {cvData.education && cvData.education.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b pb-2">
              <GraduationCap className="w-4 h-4 text-indigo-600" />
              Education ({cvData.education.length} records)
            </span>
            <div className="space-y-2 text-xs">
              {cvData.education.map((edu, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-lg flex justify-between">
                  <div>
                    <span className="font-bold text-slate-900">{edu.degree}</span>
                    <div className="text-slate-600">{edu.institution}</div>
                  </div>
                  <span className="text-slate-500">{edu.startDate} – {edu.endDate}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Experience Highlight */}
        {cvData.experience && cvData.experience.length > 0 && (
          <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b pb-2">
              <Briefcase className="w-4 h-4 text-indigo-600" />
              Experience ({cvData.experience.length} records)
            </span>
            <div className="space-y-2 text-xs">
              {cvData.experience.map((exp, idx) => (
                <div key={idx} className="p-3 bg-slate-50 rounded-lg">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>{exp.role} @ {exp.company}</span>
                    <span className="text-slate-500 font-normal">{exp.startDate} – {exp.endDate}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Skills Highlight */}
        <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-sm space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-2 border-b pb-2">
            <Wrench className="w-4 h-4 text-indigo-600" />
            Extracted Skills
          </span>
          <div className="flex flex-wrap gap-1.5">
            {cvData.skills.technical.map((s, idx) => (
              <span key={idx} className="text-xs px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-800 font-medium border border-indigo-100">
                {s}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex justify-between items-center pt-4">
        <button
          onClick={() => navigate('/create')}
          className="px-5 py-2.5 text-xs font-semibold text-slate-600 hover:text-slate-900 transition-colors"
        >
          ← Back to Input Methods
        </button>

        <button
          onClick={handleConfirmAndProceed}
          className="flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 hover:scale-105 transition-all"
        >
          <span>Open Live CV Editor</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  )
}

