import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  ArrowRight,
  FileText,
  Edit3,
  CheckCircle2,
  Palette,
  ArrowUpDown,
  Download,
  Shield,
  Layers,
  Eye,
  ChevronRight,
} from 'lucide-react'
import { CVRenderer } from '../components/templates/CVRenderer'
import { SAMPLE_CV_EN, TEMPLATES_LIST } from '../utils/defaults'

export const LandingPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()

  const features = [
    {
      icon: Edit3,
      title: 'Real-Time Live CV Editor',
      desc: 'Type your details into clean, structured sections and watch your A4 CV update live side-by-side.',
    },
    {
      icon: Palette,
      title: 'Custom Colors & Typography',
      desc: 'Switch accent colors, fonts, and sizes anytime to match your personal style and industry.',
    },
    {
      icon: ArrowUpDown,
      title: 'Section Ordering & Custom Sections',
      desc: 'Reorder sections effortlessly and add custom sections tailored to your achievements and background.',
    },
    {
      icon: Download,
      title: 'Free Instant PDF Download',
      desc: 'Download high-resolution A4 PDF files directly with your custom file name and zero watermarks.',
    },
    {
      icon: Layers,
      title: '10 Genuinely Different Templates',
      desc: 'Handcrafted layouts designed specifically for students, software engineers, corporate executives, and academics.',
    },
    {
      icon: Shield,
      title: 'No Registration Required',
      desc: 'Full guest access with automatic browser persistence. Create, edit, and download your CV without signing up.',
    },
  ]

  return (
    <div className="space-y-20 pb-20 overflow-hidden">
      {/* Hero Section */}
      <section className="relative pt-12 pb-16 lg:pt-20 lg:pb-24">
        {/* Background Gradients */}
        <div className="absolute inset-0 -z-10 flex justify-center overflow-hidden">
          <div className="w-[800px] h-[400px] bg-gradient-to-tr from-indigo-200/40 via-purple-200/30 to-blue-200/40 blur-3xl rounded-full transform -translate-y-1/2" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-sm mb-6">
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
            <span>{t('hero.badge')}</span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-6xl font-black tracking-tight text-slate-900 max-w-4xl mx-auto leading-tight">
            {t('hero.title')}{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-blue-600">
              SmartCV
            </span>
          </h1>

          {/* Tagline */}
          <p className="text-lg sm:text-xl font-semibold text-indigo-900/80 mt-3 tracking-wide">
            {t('hero.tagline')}
          </p>

          {/* Subtitle */}
          <p className="mt-4 text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {t('hero.subtitle')}
          </p>

          {/* CTAs */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/editor"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/40 hover:-translate-y-0.5 transition-all"
            >
              <Edit3 className="w-4 h-4" />
              <span>{t('hero.primaryCta')}</span>
              <ArrowRight className="w-4 h-4" />
            </Link>

            <Link
              to="/templates"
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-sm transition-all"
            >
              <span>{t('hero.secondaryCta')}</span>
            </Link>
          </div>

          {/* Trust points */}
          <div className="mt-8 flex flex-wrap justify-center items-center gap-x-6 gap-y-2 text-xs font-medium text-slate-500">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {t('hero.noCard')}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {t('hero.downloads')}
            </span>
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              {t('hero.languages')}
            </span>
          </div>
        </div>

        {/* Live Interactive Preview Teaser */}
        <div className="mt-12 max-w-4xl mx-auto px-4">
          <div className="relative rounded-2xl p-2 bg-slate-900/5 shadow-2xl border border-slate-200/80 backdrop-blur">
            <div className="bg-slate-100 rounded-xl p-4 sm:p-6 overflow-hidden max-h-[500px] flex justify-center">
              <div className="transform scale-[0.68] sm:scale-[0.78] origin-top shadow-xl rounded-lg overflow-hidden pointer-events-none">
                <CVRenderer data={SAMPLE_CV_EN} />
              </div>
            </div>
            <div className="absolute inset-x-0 bottom-6 flex justify-center">
              <Link
                to="/editor"
                className="px-6 py-2.5 rounded-full text-xs font-bold text-white bg-slate-900/90 hover:bg-slate-900 backdrop-blur shadow-lg flex items-center gap-2 transition-transform hover:scale-105"
              >
                <span>Open Live CV Editor</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Live CV Editor Showcase Section */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            {t('methods.title')}
          </h2>
          <p className="text-sm text-slate-600 mt-2">
            {t('methods.subtitle')}
          </p>
        </div>

        <div
          onClick={() => navigate('/editor')}
          className="group bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/90 hover:border-indigo-400 shadow-sm hover:shadow-xl transition-all cursor-pointer flex flex-col md:flex-row items-center justify-between gap-8"
        >
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 text-center sm:text-left">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center bg-gradient-to-br from-indigo-500/10 to-blue-500/10 border border-indigo-200 text-indigo-600 shrink-0">
              <Edit3 className="w-8 h-8" />
            </div>
            <div className="space-y-2 max-w-xl">
              <span className="text-[11px] font-bold uppercase tracking-wider text-indigo-600 block">
                Instant A4 Builder
              </span>
              <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                {t('methods.liveEditor.title')}
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                {t('methods.liveEditor.desc')}
              </p>
              <div className="flex flex-wrap justify-center sm:justify-start gap-2 pt-2 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                  <Eye className="w-3.5 h-3.5 text-indigo-600" />
                  Live A4 Preview
                </span>
                <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  10 Templates
                </span>
                <span className="inline-flex items-center gap-1 bg-slate-100 px-2.5 py-1 rounded-lg">
                  <Download className="w-3.5 h-3.5 text-indigo-600" />
                  Free A4 PDF Download
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            <span className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl text-xs font-bold text-white bg-indigo-600 group-hover:bg-indigo-700 shadow-md shadow-indigo-600/20 transition-all">
              <span>{t('methods.liveEditor.action')}</span>
              <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="bg-slate-900 text-white py-16 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-400">
              Platform Capabilities
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mt-2">
              Engineered for Real Career Success
            </h2>
            <p className="text-sm text-slate-400 mt-3 leading-relaxed">
              SmartCV makes professional CV creation fast and effortless with an intuitive live editor and clean templates.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feat, idx) => {
              const Icon = feat.icon
              return (
                <div key={idx} className="bg-slate-800/60 rounded-2xl p-6 border border-slate-700/60 hover:border-indigo-500 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500/20 text-indigo-400 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Template Gallery Teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">
              Template Gallery
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-1">
              10 Tailored CV Templates
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Switch designs anytime with one click without losing your entered data.
            </p>
          </div>
          <Link
            to="/templates"
            className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 hover:text-indigo-700"
          >
            <span>View All 10 Templates</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {TEMPLATES_LIST.slice(0, 3).map((template) => (
            <div
              key={template.id}
              onClick={() => navigate(`/create?template=${template.id}`)}
              className="group bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-xl hover:border-indigo-400 transition-all cursor-pointer flex flex-col justify-between"
            >
              <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
                    {template.name}
                  </h3>
                  <span className="text-[10px] font-semibold text-slate-500">{template.category}</span>
                </div>
                <span className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 font-semibold">
                  A4 Ready
                </span>
              </div>
              <div className="bg-slate-50 p-4 flex justify-center h-48 overflow-hidden items-start">
                <div className="transform scale-[0.4] origin-top pointer-events-none">
                  <CVRenderer data={{ ...SAMPLE_CV_EN, templateId: template.id }} />
                </div>
              </div>
              <div className="p-4 bg-white flex justify-between items-center text-xs">
                <span className="text-[11px] text-slate-500 font-medium truncate max-w-[200px]">{template.bestFor}</span>
                <span className="font-bold text-indigo-600 group-hover:text-indigo-700">Use Template</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-indigo-700 via-purple-700 to-indigo-800 p-8 sm:p-12 text-center text-white shadow-xl">
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to Build Your Professional CV?
          </h2>
          <p className="mt-3 text-xs sm:text-sm text-indigo-100 max-w-xl mx-auto">
            No credit card, no subscription, no sign-up wall. Build your CV in our live editor and download free PDF right now.
          </p>
          <div className="mt-8">
            <Link
              to="/editor"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl text-sm font-bold text-indigo-950 bg-white hover:bg-slate-100 shadow-lg hover:scale-105 transition-all"
            >
              <span>{t('hero.primaryCta')}</span>
              <ArrowRight className="w-4 h-4 text-indigo-600" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
