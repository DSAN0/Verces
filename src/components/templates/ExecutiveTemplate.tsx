import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, ShieldCheck, TrendingUp, Link2 } from 'lucide-react'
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

export const ExecutiveTemplate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#0f172a'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const headingCls = 'text-xs font-bold uppercase tracking-widest text-slate-900 border-b pb-1 mb-3'

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="cv-item mb-6 bg-slate-50 p-4 rounded-lg border border-slate-200">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-1.5 flex items-center gap-1.5">
          <TrendingUp className="w-3.5 h-3.5 text-amber-700" />
          Executive Summary & Value Proposition
        </h2>
        <p className="text-xs leading-relaxed text-slate-700 text-justify whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    skills: skillGroups.length > 0 ? (
      <section key="skills" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Core Leadership & Strategic Competencies
        </h2>
        <div className="space-y-2.5 text-xs">
          {skillGroups.map((group, gIdx) => (
            <div key={gIdx} className="cv-item">
              {group.category && <div className="text-[11px] font-bold text-slate-700 mb-1">{group.category}</div>}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {group.items.map((s, idx) => (
                  <div key={idx} className="flex items-center gap-2 p-1.5 rounded bg-slate-100/70 border border-slate-200/60 font-medium text-slate-800">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-700 shrink-0" />
                    <span className="truncate">{s}</span>
                  </div>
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
          Leadership & Executive Experience
        </h2>
        <div className="space-y-4 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span className="text-sm">{exp.role}</span>
                <span className="text-slate-500 font-normal text-[11px] shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.company && (
                <div className="text-amber-800 font-semibold text-[11px] mb-1">
                  {exp.company}{exp.location ? ` | ${exp.location}` : ''}
                </div>
              )}
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 space-y-1 text-slate-700 leading-relaxed">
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

    education: education && education.length > 0 ? (
      <section key="education" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Education & Credentials
        </h2>
        <div className="space-y-2.5 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between font-bold text-slate-900 gap-2">
                <span>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                <span className="text-slate-400 font-normal text-[11px] shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-slate-600 text-[11px]">{edu.institution}</div>
              {edu.grade && <div className="text-slate-700 text-[11px]">{edu.grade}</div>}
              {edu.description && <p className="text-slate-600 text-[11px] whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Strategic Initiatives & Projects
        </h2>
        <div className="space-y-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item">
                <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                  <span>{proj.name}</span>
                  {projDate && <span className="text-[11px] font-normal text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-slate-500 text-[11px] mt-0.5">Technologies: {proj.technologies.join(', ')}</p>
                )}
                {proj.projectUrl && (
                  <a href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`} target="_blank" rel="noreferrer" className="text-amber-800 text-[11px] underline font-normal break-all block mt-0.5">
                    {proj.projectUrl}
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </section>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <section key="certifications" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Certifications & Memberships
        </h2>
        <div className="space-y-2 text-xs">
          {certifications.map((c) => (
            <div key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  {c.issuer && <span className="text-slate-500 text-[11px]"> — {c.issuer}</span>}
                </div>
                {c.date && <span className="text-slate-500 text-[11px] shrink-0">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-slate-600 text-[11px] mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && <a href={c.url.startsWith('http') ? c.url : `https://${c.url}`} target="_blank" rel="noreferrer" className="text-amber-800 text-[11px] underline">{c.url}</a>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <section key="languages" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Languages
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          {languages.map((l) => (
            <div key={l.id} className="cv-item flex justify-between">
              <span className="font-medium text-slate-900">{l.language}</span>
              <span className="text-slate-500">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Key Achievements
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <span className="font-bold text-slate-900">{a.title}</span>
              {a.date && <span className="text-slate-500 text-[11px]"> ({formatCVDate(a.date)})</span>}
              {a.description && <p className="text-slate-600 whitespace-pre-line">{a.description}</p>}
              {a.link && (
                <a href={a.link.startsWith('http') ? a.link : `https://${a.link}`} target="_blank" rel="noreferrer" className="text-amber-800 text-[11px] underline break-all block mt-0.5">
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
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2">
          Executive References
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold text-slate-900">{r.name}</div>
              <div>{r.position}{r.organization ? `, ${r.organization}` : ''}</div>
              {r.email && <div className="text-amber-800 text-[11px]">{r.email}</div>}
              {r.phone && <div className="text-slate-500 text-[11px]">{r.phone}</div>}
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
      {/* Executive Header Banner */}
      <div className="border-b-4 pb-6 mb-6" style={{ borderColor: primary }}>
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-widest text-amber-700 mb-1 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Executive Leadership Profile
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Executive Candidate'}
            </h1>
            <p className="text-base font-semibold text-slate-700 tracking-wide mt-1">
              {personalInfo.jobTitle || 'Chief Technology Officer / Senior Director'}
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-x-4 gap-y-1 text-xs text-slate-600">
            {personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-slate-400" />{personalInfo.email}</span>}
            {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-slate-400" />{personalInfo.phone}</span>}
            {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-slate-400" />{personalInfo.location}</span>}
            {personalInfo.linkedin && <span className="flex items-center gap-1"><LinkedinIcon className="w-3.5 h-3.5 text-slate-400" />{personalInfo.linkedin}</span>}
            {personalInfo.extraDetails?.map((item) =>
              item.title || item.description ? (
                <span key={item.id} className="flex items-center gap-1">
                  <Link2 className="w-3.5 h-3.5 text-slate-400" />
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
