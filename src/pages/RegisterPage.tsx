import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { UserPlus, Lock, Mail, User, AlertCircle, Loader2, Save } from 'lucide-react'
import { ApiService } from '../services/api'
import { StorageService } from '../services/storage'

export const RegisterPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirect = searchParams.get('redirect')
  const action = searchParams.get('action')
  const isSaveIntent = action === 'save' || sessionStorage.getItem('smartcv_pending_save_intent') === 'true'

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const res = await ApiService.register({ name, email, password })
      localStorage.setItem('smartcv_access_token', res.access)
      localStorage.setItem('smartcv_refresh_token', res.refresh)
      localStorage.setItem('smartcv_user_email', res.user.email)
      window.dispatchEvent(new Event('smartcv_auth_change'))

      // If user registered to save their CV:
      if (isSaveIntent) {
        try {
          const guestCV = await StorageService.getGuestCV()
          if (guestCV && (guestCV.personalInfo?.fullName || guestCV.title)) {
            const saved = await ApiService.claimGuestCV(guestCV)
            if (saved && saved.id) {
              await StorageService.saveGuestCV({ ...guestCV, id: saved.id })
            }
          }
        } catch (e) {
          console.warn('Guest claim note:', e)
        } finally {
          sessionStorage.removeItem('smartcv_pending_save_intent')
        }
        navigate('/editor?saved=true')
        return
      }

      // Routine registration: NEVER auto-duplicate
      navigate(redirect === 'editor' ? '/editor' : '/dashboard')
    } catch (err: any) {
      setErrorMessage(err.message || 'Registration failed. Please check inputs.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-slate-200 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t('auth.registerTitle')}</h1>
          <p className="text-xs text-slate-500">100% Free Account. Save multiple CVs & access from any device.</p>
        </div>

        {/* Informational banner when creating account to save CV */}
        {isSaveIntent && (
          <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs flex items-start gap-2.5">
            <Save className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold">Create Free Account to Save CV</p>
              <p className="text-[11px] text-indigo-700">Your CV will be safely stored in your account and you can continue editing anytime.</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleRegister} className="space-y-4 text-xs">
          <div>
            <label className="font-semibold text-slate-700 block mb-1">{t('auth.name')}</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dulith Samarasinghe"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">{t('auth.email')}</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="font-semibold text-slate-700 block mb-1">{t('auth.password')}</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 outline-none"
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">Must be at least 6 characters</span>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Create Account</span>}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t">
          <span>{t('auth.haveAccount')} </span>
          <Link
            to={isSaveIntent ? '/login?redirect=editor&action=save' : '/login'}
            className="font-bold text-indigo-600 hover:underline"
          >
            {t('nav.login')}
          </Link>
        </div>
      </div>
    </div>
  )
}

