import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
  FileText,
  PlusCircle,
  Copy,
  Trash2,
  Edit3,
  Download,
  Clock,
  Sparkles,
  LayoutDashboard,
  ShieldCheck,
  Loader2,
  ExternalLink,
  AlertCircle,
  X,
} from 'lucide-react'
import { ApiService } from '../services/api'
import { StorageService } from '../services/storage'
import { CVData } from '../types/cv'
import { CVRenderer } from '../components/templates/CVRenderer'
import { DownloadPdfModal } from '../components/ui/DownloadPdfModal'

export const DashboardPage: React.FC = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [cvList, setCvList] = useState<CVData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [pdfTargetCV, setPdfTargetCV] = useState<CVData | null>(null)
  const [deleteTargetCV, setDeleteTargetCV] = useState<CVData | null>(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)
  const userEmail = localStorage.getItem('smartcv_user_email') || 'User'

  const loadCVs = async () => {
    setIsLoading(true)
    try {
      const data = await ApiService.getCloudCVs()
      setCvList(data)
    } catch (e) {
      console.warn('Failed to load cloud CVs:', e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    const token = localStorage.getItem('smartcv_access_token')
    if (!token) {
      navigate('/login')
      return
    }
    loadCVs()
  }, [navigate])

  const handleEditCV = async (cv: CVData) => {
    await StorageService.saveGuestCV(cv)
    navigate('/editor')
  }

  const handleDuplicateCV = async (id?: string) => {
    if (!id) return
    setActionError(null)
    try {
      await ApiService.duplicateCV(id)
      await loadCVs()
    } catch (e: any) {
      setActionError(e.message || 'Failed to duplicate CV')
    }
  }

  const confirmDeleteCV = async () => {
    if (!deleteTargetCV?.id) return
    setIsDeleting(true)
    setActionError(null)
    try {
      await ApiService.deleteCloudCV(deleteTargetCV.id)
      setDeleteTargetCV(null)
      await loadCVs()
    } catch (e: any) {
      setActionError(e.message || 'Failed to delete CV')
    } finally {
      setIsDeleting(false)
    }
  }

  const handleDownloadPDF = (cv: CVData) => {
    setPdfTargetCV(cv)
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full border border-indigo-200">
            Personal Dashboard
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight mt-1">
            Welcome back, {userEmail.split('@')[0]}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">Manage your saved CV documents and cloud versions.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/create"
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-md shadow-indigo-600/30 transition-all hover:scale-105"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New CV</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      {actionError && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{actionError}</span>
          </div>
          <button type="button" onClick={() => setActionError(null)} className="text-red-500 hover:text-red-700 p-1">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Total Saved CVs</span>
          <div className="text-2xl font-black text-slate-900 mt-1">{cvList.length}</div>
          <span className="text-[11px] text-emerald-600 font-medium">Cloud synced</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">Account Plan</span>
          <div className="text-2xl font-black text-indigo-600 mt-1">100% Free</div>
          <span className="text-[11px] text-slate-500 font-medium">All 10 templates & exports unlocked</span>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
          <span className="text-xs font-semibold text-slate-500">CV Format</span>
          <div className="text-2xl font-black text-slate-900 mt-1">English A4</div>
          <span className="text-[11px] text-slate-500 font-medium">ATS-ready PDF exports</span>
        </div>
      </div>

      {/* CV Document Gallery */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">Your CV Documents</h2>

        {isLoading ? (
          <div className="py-16 text-center space-y-2">
            <Loader2 className="w-6 h-6 animate-spin text-indigo-600 mx-auto" />
            <div className="text-xs text-slate-500">Loading your CVs...</div>
          </div>
        ) : cvList.length === 0 ? (
          <div className="bg-white rounded-3xl p-12 text-center border border-dashed border-slate-300 space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">No Cloud CVs Found</h3>
              <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
                You haven't saved any CVs to your account yet. You can create a new CV right now or open your active draft.
              </p>
            </div>
            <Link
              to="/create"
              className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create Your First CV</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cvList.map((cv) => (
              <div
                key={cv.id}
                className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between"
              >
                {/* Header */}
                <div className="p-4 border-b border-slate-100 flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 truncate max-w-[180px]">{cv.title}</h3>
                    <span className="text-[10px] text-slate-500">
                      {cv.templateId} • English
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleDuplicateCV(cv.id)}
                      className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => setDeleteTargetCV(cv)}
                      className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Document Preview Snapshot */}
                <div
                  onClick={() => handleEditCV(cv)}
                  className="bg-slate-100 p-3 flex justify-center h-44 sm:h-48 overflow-hidden items-start cursor-pointer hover:bg-slate-200/50 transition-colors"
                >
                  <div className="transform scale-[0.34] sm:scale-[0.38] origin-top pointer-events-none shadow shrink-0">
                    <CVRenderer data={cv} />
                  </div>
                </div>

                {/* Action Footer */}
                <div className="p-4 bg-white flex justify-between items-center text-xs border-t border-slate-100">
                  <button
                    onClick={() => handleEditCV(cv)}
                    className="flex items-center gap-1 font-bold text-indigo-600 hover:text-indigo-800"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Open in Editor</span>
                  </button>

                  <button
                    onClick={() => handleDownloadPDF(cv)}
                    className="flex items-center gap-1 font-semibold text-slate-600 hover:text-slate-900"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <DownloadPdfModal
        isOpen={!!pdfTargetCV}
        cvData={pdfTargetCV}
        onClose={() => setPdfTargetCV(null)}
      />

      {/* Delete Confirmation Modal */}
      {deleteTargetCV && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4 text-xs">
            <div className="flex justify-between items-start">
              <h3 className="text-base font-bold text-slate-900">Delete CV?</h3>
              <button
                type="button"
                onClick={() => setDeleteTargetCV(null)}
                disabled={isDeleting}
                className="text-slate-400 hover:text-slate-600 p-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-slate-600 leading-relaxed">
              Are you sure you want to permanently delete <strong>{deleteTargetCV.title || 'this CV'}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTargetCV(null)}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmDeleteCV}
                disabled={isDeleting}
                className="px-4 py-2 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50"
              >
                {isDeleting ? 'Deleting...' : 'Delete CV'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

