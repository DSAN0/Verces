import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, Terminal, GitBranch, Server, Cpu, Link2 } from 'lucide-react'
import { LinkedinIcon } from '../ui/Icons'
import {
  formatCVDate,
  formatDateRange,
  getOrderedSectionKeys,
  getSkillGroups,
  renderCustomSectionBlock,
} from './templateHelpers'

interface Props {
  data: CVData
}

export const TechnicalTemplate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#0284c7'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const headingCls = 'text-xs font-bold uppercase tracking-wider text-slate-900 border-b pb-1 mb-3 flex items-center gap-1.5'

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <Cpu className="w-3.5 h-3.5" style={{ color: primary }} />
          {'// SYSTEM OVERVIEW & SUMMARY'}
        </h2>
        <p className="cv-item text-xs leading-relaxed text-slate-700 whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    skills: skillGroups.length > 0 ? (
      <section key="skills" className="mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2.5 flex items-center gap-1.5">
          <Server className="w-3.5 h-3.5" style={{ color: primary }} />
          {'// TECHNICAL STACK & COMPETENCIES'}
        </h2>
        <div className="space-y-2 text-xs">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && (
                <span className="text-[11px] font-semibold text-slate-600 block mb-1">{group.category}:</span>
              )}
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((s, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-white text-slate-800 border border-slate-300 font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <section key="experience" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <GitBranch className="w-3.5 h-3.5" style={{ color: primary }} />
          {'// WORK HISTORY'}
        </h2>
        <div className="space-y-4 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span className="text-sm">{exp.role}{exp.company ? ` @ ${exp.company}` : ''}</span>
                <span className="text-slate-500 font-normal text-[11px] shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1.5 space-y-1 text-slate-700 leading-relaxed">
                  {exp.responsibilities.filter(Boolean).map((r, idx) => (
                    <li key={idx} className="whitespace-pre-line">{r}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <Terminal className="w-3.5 h-3.5" style={{ color: primary }} />
          {'// FEATURED REPOSITORIES & PROJECTS'}
        </h2>
        <div className="space-y-3.5 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item border-l-2 pl-3 py-1" style={{ borderColor: primary }}>
                <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                  <span className="text-sm">{proj.name}</span>
                  {projDate && <span className="text-[11px] font-normal text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-slate-700 mt-1 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-sky-50 text-sky-800 border border-sky-200">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {proj.projectUrl && (
                  <a
                    href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] underline font-normal break-all block mt-1.5"
                    style={{ color: primary }}
                  >
                    {proj.projectUrl}
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </section>
    ) : null,

    education: education && education.length > 0 ? (
      <section key="education" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          {'// EDUCATION'}
        </h2>
        <div className="space-y-2 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span>{edu.degree}{edu.field ? ` — ${edu.field}` : ''}</span>
                <span className="text-slate-400 font-normal text-[10px] shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-slate-600 text-[11px]">{edu.institution}</div>
              {edu.grade && <div className="text-emerald-700 font-semibold text-[11px] mt-0.5">{edu.grade}</div>}
              {edu.description && <p className="text-slate-600 text-[11px] mt-0.5 whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <section key="certifications" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          {'// CERTIFICATIONS'}
        </h2>
        <div className="space-y-2 text-xs">
          {certifications.map((c) => (
            <div key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-bold text-slate-900">{c.name}</span>
                  {c.issuer && <span className="text-slate-600 text-[11px]"> — {c.issuer}</span>}
                </div>
                {c.date && <span className="text-slate-500 text-[10px] shrink-0">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-slate-600 text-[11px] mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && (
                <a href={c.url.startsWith('http') ? c.url : `https://${c.url}`} target="_blank" rel="noreferrer" className="text-[11px] underline" style={{ color: primary }}>
                  {c.url}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <section key="languages" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          {'// LANGUAGES'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          {languages.map((l) => (
            <div key={l.id} className="cv-item flex justify-between">
              <span className="font-medium text-slate-800">{l.language}</span>
              <span className="text-slate-500">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          {'// ACHIEVEMENTS'}
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <span className="font-bold text-slate-900">{a.title}</span>
              {a.date && <span className="text-slate-500 text-[11px]"> ({formatCVDate(a.date)})</span>}
              {a.description && <p className="text-slate-600 whitespace-pre-line">{a.description}</p>}
              {a.link && (
                <a href={a.link.startsWith('http') ? a.link : `https://${a.link}`} target="_blank" rel="noreferrer" className="text-[11px] underline break-all block mt-0.5" style={{ color: primary }}>
                  {a.link}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    references: references && references.length > 0 ? (
      <section key="references" className="mb-6 pt-3 border-t text-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
          {'// REFERENCES'}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold text-slate-900">{r.name}</div>
              <div className="text-[11px]">{r.position}{r.organization ? `, ${r.organization}` : ''}</div>
              {r.email && <div className="text-[11px]" style={{ color: primary }}>{r.email}</div>}
              {r.phone && <div className="text-[11px] text-slate-500">{r.phone}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
  }

  for (const cs of customSections || []) {
    sectionsMap[`custom:${cs.id}`] = renderCustomSectionBlock(cs, primary, headingCls, { borderColor: primary })
  }

  return (
    <div className="w-full bg-white text-slate-800 p-8 sm:p-12 max-w-[210mm] mx-auto min-h-[297mm]">
      {/* Tech Header */}
      <div className="border-b-2 pb-5 mb-6" style={{ borderColor: primary }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold mb-1" style={{ color: primary }}>
              <Terminal className="w-3.5 h-3.5" />
              <span>~/engineer/profile</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Software Engineer'}
            </h1>
            <p className="text-sm font-semibold text-slate-600 mt-0.5">
              {personalInfo.jobTitle || 'Full Stack Engineer'}
            </p>
          </div>

          <div className="flex flex-col items-start sm:items-end text-xs text-slate-600 space-y-1">
            {personalInfo.email && <span className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5" style={{ color: primary }} />{personalInfo.email}</span>}
            {personalInfo.phone && <span className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5" style={{ color: primary }} />{personalInfo.phone}</span>}
            {personalInfo.location && <span className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5" style={{ color: primary }} />{personalInfo.location}</span>}
            {personalInfo.linkedin && <span className="flex items-center gap-1.5"><LinkedinIcon className="w-3.5 h-3.5" style={{ color: primary }} />{personalInfo.linkedin}</span>}
            {personalInfo.portfolio && <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5" style={{ color: primary }} />{personalInfo.portfolio}</span>}
            {personalInfo.extraDetails?.map((item) =>
              item.title || item.description ? (
                <span key={item.id} className="flex items-center gap-1.5">
                  <Link2 className="w-3.5 h-3.5" style={{ color: primary }} />
                  <span>
                    {item.title ? `${item.title}: ` : ''}
                    {item.description}
                  </span>
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>

      {orderedKeys.map((key) => sectionsMap[key])}
    </div>
  )
}
