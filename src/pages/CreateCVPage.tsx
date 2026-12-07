import React, { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Edit3,
  ArrowRight,
  Layout,
  Download,
  FilePlus2,
  CheckCircle2,
  Eye,
} from 'lucide-react'
import { StorageService } from '../services/storage'
import { CVData, TemplateId } from '../types/cv'
import { SAMPLE_CV_EN, BLANK_CV_EN, TEMPLATES_LIST } from '../utils/defaults'

export const CreateCVPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const initialTemplate = (searchParams.get('template') as TemplateId) || 'modern-corporate'
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateId>(initialTemplate)

  const handleOpenLiveEditor = async (startFresh: boolean) => {
    if (startFresh) {
      const freshCV: CVData = {
        ...BLANK_CV_EN,
        id: 'guest-' + Date.now(),
        templateId: selectedTemplate,
        language: 'en',
      }
      await StorageService.saveGuestCV(freshCV)
      navigate('/editor')
      return
    }

    const existing = await StorageService.getGuestCV()
    const nextCV: CVData = {
      ...(existing || SAMPLE_CV_EN),
      templateId: searchParams.get('template') ? selectedTemplate : existing?.templateId || selectedTemplate,
      language: 'en',
    }
    await StorageService.saveGuestCV(nextCV)
    navigate('/editor')
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
      <div className="text-center mb-8">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          Live CV Editor
        </span>
        <h1 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mt-3">
          Create Your CV in the Live CV Editor
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 mt-2 max-w-xl mx-auto">
          Fill in your details step-by-step with real-time A4 live preview, switch between 10 templates, and download free PDF files.
        </p>
      </div>

      {/* Single Live CV Editor Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-10 border border-slate-200 shadow-sm space-y-8">
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0 border border-indigo-100">
            <Edit3 className="w-8 h-8" />
          </div>
          <div className="space-y-1.5">
            <h2 className="text-xl font-bold text-slate-900">Live CV Editor</h2>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Build and customize every section manually with instant live preview, color palettes, typography controls, and zero sign-up required.
            </p>
          </div>
        </div>

        {/* Starting Template */}
        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 text-xs">
          <label className="font-bold text-slate-700 flex items-center gap-1.5 mb-2">
            <Layout className="w-3.5 h-3.5 text-indigo-600" />
            <span>Starting Template</span>
          </label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value as TemplateId)}
            className="w-full p-2.5 bg-white rounded-xl border border-slate-300 font-semibold text-slate-800 outline-none focus:border-indigo-500"
          >
            {TEMPLATES_LIST.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.name} ({tpl.category})
              </option>
            ))}
          </select>
        </div>

        {/* Highlights */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="flex items-center gap-2 bg-slate-50/70 px-3.5 py-2.5 rounded-xl border border-slate-100">
            <Eye className="w-4 h-4 text-indigo-600 shrink-0" />
            <span className="font-medium">Real-time A4 Preview</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-50/70 px-3.5 py-2.5 rounded-xl border border-slate-100">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-medium">Auto-saved in Browser</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-50/70 px-3.5 py-2.5 rounded-xl border border-slate-100">
            <Download className="w-4 h-4 text-blue-600 shrink-0" />
            <span className="font-medium">Free PDF Download</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            onClick={() => handleOpenLiveEditor(false)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/25 transition-all hover:scale-[1.02]"
          >
            <Edit3 className="w-4 h-4" />
            <span>Open Live CV Editor</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={() => handleOpenLiveEditor(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 transition-all"
          >
            <FilePlus2 className="w-4 h-4 text-indigo-600" />
            <span>Start Fresh Blank CV</span>
          </button>
        </div>
      </div>
    </div>
  )
}
