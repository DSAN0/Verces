import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Check, ArrowRight, Layout, Sparkles, Filter } from 'lucide-react'
import { TEMPLATES_LIST, SAMPLE_CV_EN } from '../utils/defaults'
import { CVRenderer } from '../components/templates/CVRenderer'
import { TemplateId } from '../types/cv'
import { StorageService } from '../services/storage'

export const TemplatesPage: React.FC = () => {
  const navigate = useNavigate()
  const [selectedCategory, setSelectedCategory] = useState<string>('All')

  const categories = ['All', 'Corporate', 'Tech', 'Entry Level', 'Creative', 'Executive', 'Academic', 'Minimal']

  const filteredTemplates =
    selectedCategory === 'All'
      ? TEMPLATES_LIST
      : TEMPLATES_LIST.filter((t) => t.category === selectedCategory)

  const handleSelectTemplate = async (templateId: TemplateId) => {
    const current = await StorageService.getGuestCV()
    const updated = {
      ...current,
      templateId,
    }
    await StorageService.saveGuestCV(updated)
    navigate('/editor')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-8 sm:space-y-12">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          Template Gallery
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          10 Professionally Crafted CV Templates
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Each layout is uniquely engineered for specific roles and industries. Switch templates anytime without losing a single word of your CV.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap justify-center items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              selectedCategory === cat
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredTemplates.map((template) => (
          <div
            key={template.id}
            className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-400 transition-all flex flex-col justify-between"
          >
            {/* Top header bar */}
            <div className="p-5 border-b border-slate-100 flex justify-between items-start">
              <div>
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                  {template.name}
                </h3>
                <span className="text-[11px] font-semibold text-slate-500 mt-0.5 block">{template.category}</span>
              </div>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                A4 Printable
              </span>
            </div>

            {/* Document Preview Box */}
            <div className="bg-slate-100 p-3 sm:p-4 flex justify-center h-56 sm:h-64 overflow-hidden items-start border-b border-slate-100">
              <div className="transform scale-[0.36] sm:scale-[0.45] origin-top pointer-events-none shadow-md shrink-0">
                <CVRenderer data={{ ...SAMPLE_CV_EN, templateId: template.id }} />
              </div>
            </div>

            {/* Description & Action */}
            <div className="p-5 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed min-h-[36px]">
                {template.description}
              </p>

              <div className="text-[11px] text-slate-700 font-medium">
                <span className="font-bold text-slate-900">Recommended for: </span>
                {template.bestFor}
              </div>

              <button
                onClick={() => handleSelectTemplate(template.id)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-all"
              >
                <span>Use This Template</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

