import React from 'react'
import { Link } from 'react-router-dom'
import { FileText, Heart, Shield, CheckCircle2 } from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 text-xs border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Brand */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <FileText className="w-4 h-4" />
              </div>
              <span className="text-base font-extrabold text-white tracking-tight">
                Smart<span className="text-indigo-400">CV</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed">
              Your Career. Your Story. Your Professional CV.
              Empowering students, fresh graduates, and seasoned professionals with 100% free online CV creation.
            </p>
            <div className="flex items-center gap-2 text-[11px] text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>100% Free • No Subscription • No Login Required</span>
            </div>
          </div>

          {/* CV Creation */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">CV Builder</h4>
            <ul className="space-y-2">
              <li><Link to="/editor" className="hover:text-white transition-colors">Live CV Editor</Link></li>
              <li><Link to="/templates" className="hover:text-white transition-colors">Browse 10 Templates</Link></li>
              <li><Link to="/create" className="hover:text-white transition-colors">Start New CV</Link></li>
              <li><Link to="/dashboard" className="hover:text-white transition-colors">My Saved CVs</Link></li>
            </ul>
          </div>

          {/* Core Capabilities */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Core Features</h4>
            <ul className="space-y-2">
              <li><Link to="/features" className="hover:text-white transition-colors">Real-Time A4 Preview</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Custom Colors & Fonts</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">Free A4 PDF Download</Link></li>
              <li><Link to="/features" className="hover:text-white transition-colors">10 Professional Templates</Link></li>
            </ul>
          </div>

          {/* Quick Links & Legal */}
          <div>
            <h4 className="text-white font-semibold text-xs tracking-wider uppercase mb-3">Platform</h4>
            <ul className="space-y-2">
              <li><Link to="/templates" className="hover:text-white transition-colors">10 Professional Templates</Link></li>
              <li><Link to="/how-it-works" className="hover:text-white transition-colors">How It Works</Link></li>
              <li><Link to="/faq" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
              <li className="flex items-center gap-1 text-[11px] text-slate-500 pt-1">
                <Shield className="w-3.5 h-3.5 text-indigo-400" />
                <span>Zero Data Selling • Privacy First</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row justify-between items-center gap-4 text-[11px] text-slate-500">
          <p>© {new Date().getFullYear()} SmartCV. All rights reserved. Free for everyone.</p>
          <p className="flex items-center gap-1">
            Built with <Heart className="w-3.5 h-3.5 text-red-500 inline fill-red-500" /> for job seekers & graduates worldwide.
          </p>
        </div>
      </div>
    </footer>
  )
}
