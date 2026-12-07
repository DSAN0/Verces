import React, { useLayoutEffect, useRef, useState } from 'react'
import { CVData, TemplateId } from '../../types/cv'
import { ClassicProfessional } from './ClassicProfessional'
import { ModernCorporate } from './ModernCorporate'
import { MinimalATS } from './MinimalATS'
import { GraduateTemplate } from './GraduateTemplate'
import { InternshipTemplate } from './InternshipTemplate'
import { TechnicalTemplate } from './TechnicalTemplate'
import { CreativeTemplate } from './CreativeTemplate'
import { ExecutiveTemplate } from './ExecutiveTemplate'
import { AcademicTemplate } from './AcademicTemplate'
import { ElegantProfessional } from './ElegantProfessional'

interface Props {
  data: CVData
  id?: string
  showPageBreaks?: boolean
  hideBreakOverlay?: boolean
  onPageCountChange?: (count: number) => void
}

const PAGE_MARGIN_TOP = 48 // ~12.7mm top margin on Page 2+
const PAGE_MARGIN_BOTTOM = 48 // ~12.7mm bottom margin on Page 1+

function pushElementDown(el: HTMLElement, delta: number, scale = 1) {
  if (delta <= 0.5) return
  const beforeTop = el.getBoundingClientRect().top / scale
  const currentMarginTop = parseFloat(window.getComputedStyle(el).marginTop) || 0
  el.style.marginTop = `${currentMarginTop + delta}px`
  el.setAttribute('data-cv-page-pad', 'true')
  const afterTop = el.getBoundingClientRect().top / scale
  const shortfall = delta - (afterTop - beforeTop)
  if (shortfall > 0.5) {
    el.style.marginTop = `${currentMarginTop + delta + shortfall}px`
  }
}

export const CVRenderer: React.FC<Props> = ({
  data,
  id = 'cv-print-area',
  showPageBreaks = true,
  hideBreakOverlay = false,
  onPageCountChange,
}) => {
  const templateId: TemplateId = data.templateId || 'modern-corporate'
  const containerRef = useRef<HTMLDivElement>(null)
  const [pageMetrics, setPageMetrics] = useState<{ count: number; pageHeight: number }>({
    count: 1,
    pageHeight: 1123,
  })

  const fontStack =
    data.theme?.fontFamily === 'Merriweather'
      ? "'Merriweather', Georgia, serif"
      : data.theme?.fontFamily === 'JetBrains Mono'
      ? "'JetBrains Mono', monospace"
      : "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"

  const sizeClass =
    data.theme?.fontSize === 'sm'
      ? 'cv-size-sm'
      : data.theme?.fontSize === 'lg'
      ? 'cv-size-lg'
      : 'cv-size-base'

  const recalculatePages = () => {
    const root = containerRef.current
    if (!root) return

    const width = root.offsetWidth
    if (!width) return
    const pageHeight = width * (297 / 210) // Exact A4 ratio

    // 1. Reset any previously applied pagination spacers
    const prevAdjusted = root.querySelectorAll<HTMLElement>('[data-cv-page-pad]')
    prevAdjusted.forEach((el) => {
      el.style.marginTop = ''
      el.removeAttribute('data-cv-page-pad')
    })

    if (showPageBreaks) {
      const rootRect = root.getBoundingClientRect()
      const scale = rootRect.width / width || 1

      const getNormalizedRect = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return {
          top: (r.top - rootRect.top) / scale,
          bottom: (r.bottom - rootRect.top) / scale,
          height: r.height / scale,
        }
      }

      const usablePageHeight = pageHeight - PAGE_MARGIN_TOP - PAGE_MARGIN_BOTTOM
      const units = Array.from(root.querySelectorAll<HTMLElement>('h2, h3, .cv-item'))

      for (const el of units) {
        const tag = el.tagName

        if (tag === 'H2' || tag === 'H3') {
          const sectionContainer = el.closest('section') || el.parentElement
          if (!sectionContainer) continue

          const isSingleHeadingSection =
            sectionContainer !== root.firstElementChild &&
            sectionContainer.querySelectorAll('h2, h3').length === 1

          const target = isSingleHeadingSection ? (sectionContainer as HTMLElement) : el
          const hRect = getNormalizedRect(el)
          const firstItem = sectionContainer.querySelector<HTMLElement>('.cv-item')
          const firstBottom = firstItem
            ? getNormalizedRect(firstItem).bottom
            : hRect.bottom + 56
          const minBlockHeight = firstBottom - hRect.top

          let p = Math.max(0, Math.floor(hRect.top / pageHeight))
          const targetTop = getNormalizedRect(target).top

          if (p > 0 && targetTop < p * pageHeight + PAGE_MARGIN_TOP - 1) {
            pushElementDown(target, p * pageHeight + PAGE_MARGIN_TOP - targetTop, scale)
          }

          const updatedHRect = getNormalizedRect(el)
          const updatedFirstBottom = firstItem
            ? getNormalizedRect(firstItem).bottom
            : updatedHRect.bottom + 56
          p = Math.max(0, Math.floor(updatedHRect.top / pageHeight))
          const safeBottom = (p + 1) * pageHeight - PAGE_MARGIN_BOTTOM

          // Never strand a heading at the bottom of a page without its first item
          if (updatedFirstBottom > safeBottom && minBlockHeight < usablePageHeight) {
            const nextPageTop = (p + 1) * pageHeight + PAGE_MARGIN_TOP
            const curTargetTop = getNormalizedRect(target).top
            pushElementDown(target, nextPageTop - curTargetTop, scale)
          }
          continue
        }

        // Handle .cv-item
        let rect = getNormalizedRect(el)
        if (rect.height <= 0) continue

        let p = Math.max(0, Math.floor(rect.top / pageHeight))
        const minTopOnPage = p * pageHeight + PAGE_MARGIN_TOP
        if (p > 0 && rect.top < minTopOnPage - 1) {
          pushElementDown(el, minTopOnPage - rect.top, scale)
          rect = getNormalizedRect(el)
          p = Math.max(0, Math.floor(rect.top / pageHeight))
        }

        const safeBottom = (p + 1) * pageHeight - PAGE_MARGIN_BOTTOM
        if (rect.bottom > safeBottom) {
          if (rect.height < usablePageHeight * 0.55) {
            // Keep whole normal entry together on next page
            const nextPageTop = (p + 1) * pageHeight + PAGE_MARGIN_TOP
            pushElementDown(el, nextPageTop - rect.top, scale)
          } else {
            // Very tall item: push individual child bullets/paragraphs cleanly across boundary
            const children = Array.from(el.querySelectorAll<HTMLElement>('li, p'))
            for (const child of children) {
              let cRect = getNormalizedRect(child)
              let cp = Math.max(0, Math.floor(cRect.top / pageHeight))
              if (cp > 0 && cRect.top < cp * pageHeight + PAGE_MARGIN_TOP - 1) {
                pushElementDown(child, cp * pageHeight + PAGE_MARGIN_TOP - cRect.top, scale)
                cRect = getNormalizedRect(child)
                cp = Math.max(0, Math.floor(cRect.top / pageHeight))
              }
              const cSafeBottom = (cp + 1) * pageHeight - PAGE_MARGIN_BOTTOM
              if (cRect.bottom > cSafeBottom && cRect.height < usablePageHeight) {
                pushElementDown(child, (cp + 1) * pageHeight + PAGE_MARGIN_TOP - cRect.top, scale)
              }
            }
          }
        }
      }
    }

    // 3. Measure final height across the root container
    const contentEl = root.firstElementChild as HTMLElement | null
    const contentHeight = contentEl ? contentEl.scrollHeight : root.scrollHeight
    const nextCount = Math.max(1, Math.ceil((contentHeight - 4) / pageHeight))

    setPageMetrics((prev) => {
      if (prev.count === nextCount && Math.abs(prev.pageHeight - pageHeight) < 1) {
        return prev
      }
      return { count: nextCount, pageHeight }
    })

    if (onPageCountChange) {
      onPageCountChange(nextCount)
    }
  }

  useLayoutEffect(() => {
    recalculatePages()
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        recalculatePages()
      })
    }
  }, [data, showPageBreaks])

  useLayoutEffect(() => {
    const root = containerRef.current
    if (!root || typeof ResizeObserver === 'undefined') return
    let lastWidth = root.offsetWidth
    const observer = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect.width || root.offsetWidth
      if (Math.abs(nextWidth - lastWidth) > 2) {
        lastWidth = nextWidth
        recalculatePages()
      }
    })
    observer.observe(root)
    return () => observer.disconnect()
  }, [])

  const renderSelectedTemplate = () => {
    switch (templateId) {
      case 'classic-professional':
        return <ClassicProfessional data={data} />
      case 'modern-corporate':
        return <ModernCorporate data={data} />
      case 'minimal-ats':
        return <MinimalATS data={data} />
      case 'graduate':
        return <GraduateTemplate data={data} />
      case 'internship':
        return <InternshipTemplate data={data} />
      case 'technical':
        return <TechnicalTemplate data={data} />
      case 'creative':
        return <CreativeTemplate data={data} />
      case 'executive':
        return <ExecutiveTemplate data={data} />
      case 'academic':
        return <AcademicTemplate data={data} />
      case 'elegant-professional':
        return <ElegantProfessional data={data} />
      default:
        return <ModernCorporate data={data} />
    }
  }

  return (
    <div
      ref={containerRef}
      id={id}
      className={`cv-renderer-container relative bg-white mx-auto ${
        hideBreakOverlay ? 'shadow-none' : 'transition-shadow duration-200 shadow-xl'
      } ${sizeClass}`}
      style={{
        width: '210mm',
        maxWidth: '210mm',
        minHeight: showPageBreaks ? `${pageMetrics.count * pageMetrics.pageHeight}px` : '297mm',
        ['--cv-font' as any]: fontStack,
      }}
    >
      {renderSelectedTemplate()}

      {/* Visual A4 Page Break Guides for Multi-Page Preview */}
      {showPageBreaks &&
        !hideBreakOverlay &&
        pageMetrics.count > 1 &&
        Array.from({ length: pageMetrics.count - 1 }).map((_, idx) => {
          const topOffset = (idx + 1) * pageMetrics.pageHeight
          return (
            <div
              key={idx}
              className="no-print pointer-events-none absolute left-0 right-0 flex items-center justify-center z-20"
              style={{ top: `${topOffset - 10}px`, height: '20px' }}
            >
              <div className="w-full h-3 bg-slate-200/90 border-y border-slate-300/80 shadow-inner flex items-center justify-center">
                <span className="px-2.5 py-0.5 rounded-full bg-slate-700 text-white text-[9px] font-bold tracking-wider uppercase shadow">
                  Page {idx + 2}
                </span>
              </div>
            </div>
          )
        })}
    </div>
  )
}
