import React, { useState, useEffect } from 'react'
import { Download, Loader2, X, FileText, AlertCircle } from 'lucide-react'
import { CVData } from '../../types/cv'
import { CVRenderer } from '../templates/CVRenderer'
import { TEMPLATES_LIST } from '../../utils/defaults'

interface Props {
  isOpen: boolean
  cvData: CVData | null
  onClose: () => void
  onDownloaded?: (filename: string) => void
}

export const DownloadPdfModal: React.FC<Props> = ({ isOpen, cvData, onClose, onDownloaded }) => {
  const [fileName, setFileName] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isOpen && cvData) {
      const base =
        cvData.personalInfo?.fullName?.trim() ||
        cvData.title?.trim() ||
        'My_CV'
      setFileName(base.replace(/\s+/g, '_'))
      setError(null)
    }
  }, [isOpen, cvData])

  if (!isOpen || !cvData) return null

  const templateName =
    TEMPLATES_LIST.find((t) => t.id === cvData.templateId)?.name || cvData.templateId

  const handleDownload = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!fileName.trim()) {
      setError('Please enter a file name for your PDF.')
      return
    }
    const target = document.getElementById('cv-pdf-export-target')
    if (!target) {
      setError('Unable to prepare CV preview for download. Please try again.')
      return
    }

    setIsExporting(true)
    setError(null)
    try {
      // Wait for web fonts & multi-page layout recalculation to settle
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready
      }
      await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 150)))
      const { downloadElementAsPDF } = await import('../../services/pdfExport')
      await downloadElementAsPDF(target, fileName)
      const finalName = fileName.trim().toLowerCase().endsWith('.pdf')
        ? fileName.trim()
        : `${fileName.trim()}.pdf`
      onDownloaded?.(finalName)
      onClose()
    } catch (err: any) {
      console.error('PDF export failed:', err)
      setError(err?.message || 'Failed to generate PDF. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <>
      <div className="no-print fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5">
          <div className="flex justify-between items-start border-b pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <FileText className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Download CV as PDF</h3>
                <p className="text-[11px] text-slate-500">Template: <strong className="text-slate-700">{templateName}</strong></p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              disabled={isExporting}
              className="text-slate-400 hover:text-slate-600 p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleDownload} className="space-y-4 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1.5">
                Choose Document Name
              </label>
              <div className="flex items-center rounded-xl border border-slate-300 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 overflow-hidden bg-white">
                <input
                  type="text"
                  required
                  autoFocus
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                  placeholder="Enter file name (e.g. John_Doe_CV)"
                  className="flex-1 px-3 py-2.5 text-slate-800 outline-none font-medium"
                />
                <span className="px-3 py-2.5 bg-slate-100 text-slate-500 font-bold border-l border-slate-200">
                  .pdf
                </span>
              </div>
              <span className="text-[11px] text-slate-400 mt-1 block">
                Downloads directly in A4 size using your selected template.
              </span>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isExporting}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isExporting || !fileName.trim()}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm disabled:opacity-50"
              >
                {isExporting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Preparing PDF...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-4 h-4" />
                    <span>Download PDF</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Hidden exact-210mm unscaled A4 render container for faithful template PDF capture */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: '-10000px',
          top: 0,
          width: '210mm',
          pointerEvents: 'none',
          opacity: 1,
          zIndex: -1,
        }}
      >
        <CVRenderer
          data={cvData}
          id="cv-pdf-export-target"
          showPageBreaks={true}
          hideBreakOverlay={true}
        />
      </div>
    </>
  )
}
