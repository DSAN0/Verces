import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FileText, LogOut, LayoutDashboard, PlusCircle, Menu, X } from 'lucide-react'

export const Navbar: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [token, setToken] = useState<string | null>(localStorage.getItem('smartcv_access_token'))
  const [userEmail, setUserEmail] = useState<string | null>(localStorage.getItem('smartcv_user_email'))

  useEffect(() => {
    const handleAuthChange = () => {
      setToken(localStorage.getItem('smartcv_access_token'))
      setUserEmail(localStorage.getItem('smartcv_user_email'))
    }
    window.addEventListener('storage', handleAuthChange)
    window.addEventListener('smartcv_auth_change', handleAuthChange)
    return () => {
      window.removeEventListener('storage', handleAuthChange)
      window.removeEventListener('smartcv_auth_change', handleAuthChange)
    }
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('smartcv_access_token')
    localStorage.removeItem('smartcv_refresh_token')
    localStorage.removeItem('smartcv_user_email')
    setToken(null)
    setUserEmail(null)
    window.dispatchEvent(new Event('smartcv_auth_change'))
    navigate('/')
  }

  const navLinks = [
    { label: t('nav.home'), path: '/' },
    { label: t('nav.templates'), path: '/templates' },
    { label: t('nav.features'), path: '/features' },
    { label: t('nav.howItWorks'), path: '/how-it-works' },
    { label: t('nav.faq'), path: '/faq' },
  ]

  return (
    <nav className="no-print sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-700 to-purple-600 flex items-center justify-center text-white shadow-md shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <span className="text-lg font-black tracking-tight text-slate-900 group-hover:text-indigo-600 transition-colors">
                Smart<span className="text-indigo-600">CV</span>
              </span>
              <span className="hidden sm:block text-[10px] font-medium text-slate-600 -mt-1 tracking-wide">
                Your Career. Your Story.
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`text-xs font-semibold tracking-wide transition-colors ${
                  location.pathname === link.path
                    ? 'text-indigo-600 border-b-2 border-indigo-600 py-1 font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right Controls */}
          <div className="hidden md:flex items-center gap-3">
            {/* Auth status */}
            {token ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  <LayoutDashboard className="w-3.5 h-3.5 text-indigo-600" />
                  <span>{t('nav.dashboard')}</span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="p-1.5 text-slate-500 hover:text-red-600 transition-colors rounded-lg hover:bg-red-50"
                  title={t('nav.logout')}
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 transition-colors"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  className="px-3 py-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 transition-colors"
                >
                  {t('nav.signUp')}
                </Link>
              </div>
            )}

            {/* Primary Action Button: Create My CV */}
            <Link
              to="/create"
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/30 hover:shadow-md transition-all active:scale-95"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{t('nav.createCV')}</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white px-4 pt-3 pb-5 space-y-3 shadow-lg">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-semibold text-slate-700 hover:text-indigo-600"
            >
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-slate-100 space-y-2">
            <Link
              to="/create"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600"
            >
              {t('nav.createCV')}
            </Link>
            {token ? (
              <div className="flex justify-between items-center pt-2">
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="text-xs font-semibold text-indigo-600"
                >
                  {t('nav.dashboard')} ({userEmail})
                </Link>
                <button onClick={handleLogout} className="text-xs text-red-600">
                  {t('nav.logout')}
                </button>
              </div>
            ) : (
              <div className="flex gap-2 pt-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-1/2 text-center py-2 rounded-lg border border-slate-200 text-xs font-semibold"
                >
                  {t('nav.login')}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-1/2 text-center py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold"
                >
                  {t('nav.signUp')}
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

