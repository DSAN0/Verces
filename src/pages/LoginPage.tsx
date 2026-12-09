import React, { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Save, Lock, Mail, AlertCircle, Loader2, Eye, EyeOff } from 'lucide-react'
import { ApiService } from '../services/api'
import { StorageService } from '../services/storage'

export const LoginPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const redirect = searchParams.get('redirect')
  const action = searchParams.get('action')
  const isSaveIntent = action === 'save' || sessionStorage.getItem('smartcv_pending_save_intent') === 'true'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setErrorMessage(null)

    try {
      const res = await ApiService.login({ email, password })
      localStorage.setItem('smartcv_access_token', res.access)
      localStorage.setItem('smartcv_refresh_token', res.refresh)
      localStorage.setItem('smartcv_user_email', res.user.email)
      window.dispatchEvent(new Event('smartcv_auth_change'))

      // If user came specifically to save their CV:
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

      // Routine login: NEVER duplicate or auto-claim CVs
      navigate(redirect === 'editor' ? '/editor' : '/dashboard')
    } catch (err: any) {
      setErrorMessage(err.message || 'Login failed. Please check your credentials.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-8 sm:py-12">
      <div className="max-w-md w-full bg-white rounded-3xl p-5 sm:p-8 border border-slate-200 shadow-xl space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t('auth.loginTitle')}</h1>
          <p className="text-xs text-slate-500">Access your cloud-saved CVs and manage multiple versions.</p>
        </div>

        {/* Informational banner when redirected to save CV */}
        {isSaveIntent && (
          <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-900 text-xs flex items-start gap-2.5">
            <Save className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-bold">Save your CV to your account</p>
              <p className="text-[11px] text-indigo-700">Sign in to safely store your current CV in your account and access it anytime.</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-4 text-xs">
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
            <div className="flex justify-between items-center mb-1">
              <label className="font-semibold text-slate-700">{t('auth.password')}</label>
              <Link to="/forgot-password" className="text-[11px] font-semibold text-indigo-600 hover:underline">
                {t('auth.forgotPassword')}
              </Link>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-9 pr-10 py-2.5 rounded-xl border border-slate-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 text-slate-800 outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-2.5 p-0.5 text-slate-400 hover:text-slate-600 rounded"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all disabled:opacity-50"
          >
            {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <span>Log In</span>}
          </button>
        </form>

        <div className="text-center text-xs text-slate-500 pt-2 border-t">
          <span>{t('auth.noAccount')} </span>
          <Link
            to={isSaveIntent ? '/register?redirect=editor&action=save' : '/register'}
            className="font-bold text-indigo-600 hover:underline"
          >
            {t('nav.signUp')}
          </Link>
        </div>
      </div>
    </div>
  )
}

