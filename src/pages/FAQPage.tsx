import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

export const FAQPage: React.FC = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  const faqs = [
    {
      q: 'Is SmartCV genuinely 100% free?',
      a: 'Yes, absolutely! SmartCV is completely free for everyone. There are zero subscription plans, paid templates, hidden paywalls, or download restrictions. All 10 templates and PDF downloads are 100% free.',
    },
    {
      q: 'Do I need to register or log in to create and download my CV?',
      a: 'No! You can open the Live CV Editor and immediately build, preview, and download your CV without creating an account. Your draft is automatically saved to your browser. Registration is completely optional if you want to save CVs to your personal account.',
    },
    {
      q: 'Can I add custom sections and reorder my CV layout?',
      a: 'Yes! You can move sections up or down, expand or collapse them independently, change accent colors, font styles, and font sizes, and create custom sections formatted in your selected template.',
    },
    {
      q: 'Can I switch templates without losing my entered information?',
      a: 'Yes! In the Live CV Editor, click the Templates button anytime to switch between all 10 templates while keeping 100% of your entered details intact.',
    },
  ]

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full border border-indigo-200">
          FAQ
        </span>
        <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight">
          Frequently Asked Questions
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
          Got questions? Here are honest, direct answers.
        </p>
      </div>

      <div className="space-y-4">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx
          return (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs transition-all"
            >
              <button
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="w-full p-5 flex justify-between items-center text-left text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 transition-colors"
              >
                <span>{faq.q}</span>
                {isOpen ? <ChevronUp className="w-4 h-4 text-indigo-600 shrink-0" /> : <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />}
              </button>
              {isOpen && (
                <div className="p-5 pt-0 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">
                  {faq.a}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
