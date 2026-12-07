import React from 'react'
import { Link } from 'react-router-dom'
import {
  Edit3,
  Palette,
  Download,
  Shield,
  Layers,
  ArrowRight,
  Eye,
  ArrowUpDown,
  Save,
} from 'lucide-react'

export const FeaturesPage: React.FC = () => {

  const features = [
    {
      icon: Edit3,
      title: 'Live CV Editor',
      desc: 'Clean, structured form sections for Personal Details, Summary, Experience, Education, Projects, Skills, Certifications, and Referees.',
      tag: 'Simple & Fast',
    },
    {
      icon: Eye,
      title: 'Real-Time A4 Live Preview',
      desc: 'Watch every word, color change, and font adjustment update immediately in an accurate A4 print preview beside your editor.',
      tag: 'What You See Is What You Get',
    },
    {
      icon: Layers,
      title: '10 Genuinely Different Templates',
      desc: 'Tailored for undergraduates, tech engineers, executives, academics, and creative roles. Switch layouts in 1-click while keeping all entered data intact.',
      tag: 'Career Tailored',
    },
    {
      icon: Palette,
      title: 'Custom Colors & Typography',
      desc: 'Pick from curated accent color palettes, adjust font families (Sans, Serif, Mono), and switch font sizes to fit everything cleanly.',
      tag: 'Full Control',
    },
    {
      icon: ArrowUpDown,
      title: 'Section Reordering & Custom Sections',
      desc: 'Move sections up or down to highlight your strengths and add unlimited custom sections for volunteering, awards, or publications.',
      tag: 'Flexible Layout',
    },
    {
      icon: Download,
      title: 'Instant A4 PDF Download',
      desc: 'Choose your document name and download print-ready A4 PDFs directly in your selected template without watermarks.',
      tag: '100% Free',
    },
    {
      icon: Save,
      title: 'Optional Cloud Account Sync',
      desc: 'Save your CV directly to a free personal account whenever you want to access, duplicate, or manage multiple versions from any device.',
      tag: 'Multi-CV Ready',
    },
    {
      icon: Shield,
      title: 'Guest-First Local Storage',
      desc: 'Create, edit, and export everything as a guest. All drafts auto-save to browser IndexedDB without requiring registration.',
      tag: 'Privacy First',
    },
  ]

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-16">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          Platform Features
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Everything You Need for a Winning CV
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
          Designed to help anyone create an interview-winning CV quickly without technical barriers or fees.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {features.map((feat, idx) => {
          const Icon = feat.icon
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl p-6 border border-slate-200/90 shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 mb-1 block">
                  {feat.tag}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mb-2">{feat.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{feat.desc}</p>
              </div>
            </div>
          )
        })}
      </div>

      {/* CTA Box */}
      <div className="bg-slate-900 text-white rounded-3xl p-8 sm:p-12 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Build Your CV?</h2>
        <p className="text-xs sm:text-sm text-slate-400 max-w-xl mx-auto">
          Start right now without an account. Open the Live CV Editor and download your finished CV for free.
        </p>
        <div>
          <Link
            to="/editor"
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <span>Open Live CV Editor</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}
