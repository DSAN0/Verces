import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Edit3, Palette, Layout, Download } from 'lucide-react'

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      num: '01',
      icon: Edit3,
      title: 'Open the Live CV Editor',
      desc: 'Start right away with zero sign-up required. Enter your personal details, education, work experience, projects, and skills.',
    },
    {
      num: '02',
      icon: Layout,
      title: 'Choose Your CV Template',
      desc: 'Switch between 10 professionally designed templates anytime without re-typing a single word of your information.',
    },
    {
      num: '03',
      icon: Palette,
      title: 'Customize Styling & Preview Live',
      desc: 'Pick an accent color, font family, and font size while watching your live A4 preview update immediately.',
    },
    {
      num: '04',
      icon: Download,
      title: 'Download Free PDF',
      desc: 'Choose a file name and directly download your selected template as a high-resolution A4 PDF with zero fees or watermarks.',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          User Guide
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          How It Works
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          From blank page to an interview-ready CV in minutes. Follow these simple steps.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {steps.map((s, idx) => {
          const Icon = s.icon
          return (
            <div key={idx} className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs relative">
              <span className="text-3xl font-black text-slate-200 block mb-4 font-mono">{s.num}</span>
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Icon className="w-5 h-5" />
              </div>
              <h3 className="text-sm font-bold text-slate-900 mb-2">{s.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{s.desc}</p>
            </div>
          )
        })}
      </div>

      <div className="text-center pt-4">
        <Link
          to="/editor"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 hover:scale-105 transition-all"
        >
          <span>Open Live CV Editor — It's Free</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  )
}
