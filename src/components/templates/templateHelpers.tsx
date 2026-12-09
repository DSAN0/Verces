import React from 'react'
import { CVData, CustomSection, SkillCategory } from '../../types/cv'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function formatCVDate(dateStr?: string): string {
  if (!dateStr) return ''
  const trimmed = dateStr.trim()
  // YYYY-MM-DD or YYYY-MM
  const match = trimmed.match(/^(\d{4})-(\d{2})(?:-\d{2})?$/)
  if (match) {
    const year = match[1]
    const monthIdx = parseInt(match[2], 10) - 1
    if (monthIdx >= 0 && monthIdx < 12) {
      return `${MONTHS[monthIdx]} ${year}`
    }
    return year
  }
  return trimmed
}

export function formatDateRange(
  startDate?: string,
  endDate?: string,
  current?: boolean
): string {
  const start = formatCVDate(startDate)
  const end = current ? 'Present' : formatCVDate(endDate)
  if (start && end) return `${start} – ${end}`
  if (start) return start
  if (end) return end
  return ''
}

export function toSafeExternalUrl(raw?: string): string | null {
  if (!raw) return null
  const trimmed = raw.trim()
  if (!trimmed) return null
  // Reject unsafe schemes like javascript:, data:, vbscript:
  if (/^(?:javascript|data|vbscript|file):/i.test(trimmed)) {
    return null
  }
  const normalized = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
  try {
    const parsed = new URL(normalized)
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.href
    }
    return null
  } catch {
    return null
  }
}

export interface NormalizedSkillGroup {
  category: string
  items: string[]
}

export function getSkillGroups(skills?: SkillCategory): NormalizedSkillGroup[] {
  if (!skills) return []
  if (skills.groups && skills.groups.length > 0) {
    const valid = skills.groups
      .map((g) => ({
        category: g.category?.trim() || '',
        items: (g.items || []).map((s) => s.trim()).filter(Boolean),
      }))
      .filter((g) => g.items.length > 0)
    if (valid.length > 0) return valid
  }

  const fallback: NormalizedSkillGroup[] = []
  if (skills.technical?.length) {
    fallback.push({
      category: 'Technical Skills',
      items: skills.technical,
    })
  }
  if (skills.soft?.length) {
    fallback.push({
      category: 'Soft Skills',
      items: skills.soft,
    })
  }
  if (skills.other?.length) {
    fallback.push({
      category: 'Other Skills',
      items: skills.other,
    })
  }
  return fallback
}

export const DEFAULT_BODY_SECTION_ORDER = [
  'summary',
  'experience',
  'education',
  'projects',
  'skills',
  'certifications',
  'languages',
  'achievements',
  'references',
]

export function getOrderedSectionKeys(data: CVData): string[] {
  const configured = (data.theme?.sectionOrder || []).filter((k) => k !== 'personal')
  const customKeys = (data.customSections || []).map((cs) => `custom:${cs.id}`)
  const allKnown = [...DEFAULT_BODY_SECTION_ORDER, ...customKeys]

  const ordered: string[] = []
  for (const key of configured) {
    if (allKnown.includes(key) && !ordered.includes(key)) {
      ordered.push(key)
    }
  }
  for (const key of allKnown) {
    if (!ordered.includes(key)) {
      ordered.push(key)
    }
  }
  return ordered
}

export function renderCustomSectionBlock(
  section: CustomSection,
  primary: string,
  headingClassName: string,
  headingStyle?: React.CSSProperties,
  variant: 'light' | 'dark' = 'light'
) {
  if (!section || !section.items || section.items.length === 0) return null

  return (
    <section key={`custom:${section.id}`} className="mb-6">
      <h2 className={headingClassName} style={headingStyle}>
        {section.heading}
      </h2>
      <div className="space-y-3 text-xs">
        {section.items.map((item) => {
          const dateRange =
            item.startDate || item.endDate || item.current
              ? formatDateRange(item.startDate, item.endDate, item.current)
              : item.date || ''
          return (
            <div key={item.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div className="font-bold text-slate-900">
                  <span>{item.title}</span>
                  {item.subtitle && (
                    <span className="font-normal text-slate-600"> — {item.subtitle}</span>
                  )}
                </div>
                {dateRange && (
                  <span className="text-[11px] text-slate-500 font-medium shrink-0 whitespace-nowrap">
                    {dateRange}
                  </span>
                )}
              </div>
              {item.description && (
                <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-line">
                  {item.description}
                </p>
              )}
              {(() => {
                const safeHref = toSafeExternalUrl(item.link)
                return safeHref ? (
                  <a
                    href={safeHref}
                    target="_blank"
                    rel="noreferrer"
                    className="block mt-1 text-[11px] underline break-all"
                    style={{ color: variant === 'dark' ? '#93c5fd' : primary }}
                  >
                    {item.link}
                  </a>
                ) : null
              })()}
            </div>
          )
        })}
      </div>
    </section>
  )
}
