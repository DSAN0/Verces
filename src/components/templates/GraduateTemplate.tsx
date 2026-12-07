import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, GraduationCap, Code2, Award, Link2 } from 'lucide-react'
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

export const GraduateTemplate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#0d9488'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const headingCls = 'text-xs font-bold uppercase tracking-wider text-slate-900 border-b pb-1 mb-3 flex items-center gap-1.5'

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Career Objective & Profile
        </h2>
        <p className="cv-item text-xs leading-relaxed text-slate-700 text-justify whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    education: education && education.length > 0 ? (
      <section key="education" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <GraduationCap className="w-4 h-4" style={{ color: primary }} />
          Education & Academic Background
        </h2>
        <div className="space-y-3 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item bg-slate-50 p-3 rounded border border-slate-200">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span className="text-sm">{edu.degree} {edu.field && `in ${edu.field}`}</span>
                <span className="text-slate-500 font-normal shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-slate-700 font-medium">{edu.institution}</div>
              {edu.grade && (
                <div className="inline-block mt-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                  {edu.grade}
                </div>
              )}
              {edu.description && <p className="text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <Code2 className="w-4 h-4" style={{ color: primary }} />
          Key Projects & Capstone
        </h2>
        <div className="space-y-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item border-l-2 pl-3 py-0.5" style={{ borderColor: primary }}>
                <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                  <span>{proj.name}</span>
                  {projDate && <span className="text-[11px] font-normal text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="text-[10px] px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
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
                    className="text-teal-700 underline text-[11px] font-normal break-all block mt-1.5"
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

    skills: skillGroups.length > 0 ? (
      <section key="skills" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Skills & Technical Competencies
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && <span className="font-bold text-slate-900 block mb-1">{group.category}:</span>}
              <div className="flex flex-wrap gap-1">
                {group.items.map((s, i) => (
                  <span key={i} className="px-2 py-0.5 bg-slate-100 rounded text-slate-700 text-[11px]">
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
          Internship & Practical Experience
        </h2>
        <div className="space-y-3 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span>{exp.role}{exp.company ? ` — ${exp.company}` : ''}</span>
                <span className="text-slate-500 font-normal shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1 space-y-0.5 text-slate-700">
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

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          <Award className="w-3.5 h-3.5" style={{ color: primary }} />
          Honors & Awards
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <div className="font-bold text-slate-900">{a.title}</div>
              {a.description && <div className="text-slate-600 text-[11px] whitespace-pre-line">{a.description}</div>}
              {a.link && (
                <a href={a.link.startsWith('http') ? a.link : `https://${a.link}`} target="_blank" rel="noreferrer" className="text-[11px] underline text-teal-700 break-all block mt-0.5">
                  {a.link}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <section key="certifications" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Certifications
        </h2>
        <div className="space-y-2 text-xs">
          {certifications.map((c) => (
            <div key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-semibold text-slate-900">{c.name}</span>
                  {c.issuer && <span className="text-slate-500 text-[11px]"> ({c.issuer})</span>}
                </div>
                {c.date && <span className="text-slate-500 text-[11px] shrink-0">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-slate-600 text-[11px] mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && (
                <a href={c.url.startsWith('http') ? c.url : `https://${c.url}`} target="_blank" rel="noreferrer" className="text-[11px] underline text-teal-700">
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
          Languages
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

    references: references && references.length > 0 ? (
      <section key="references" className="mb-6 pt-3 border-t text-xs">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
          Academic & Professional References
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold text-slate-900">{r.name}</div>
              <div>{r.position}</div>
              <div className="text-slate-500 text-[11px]">{r.organization}</div>
              {r.email && <div className="text-teal-700 text-[11px]">{r.email}</div>}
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
      {/* Header Banner */}
      <div className="border-l-4 pl-4 pb-2 mb-6" style={{ borderColor: primary }}>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          {personalInfo.fullName || 'Graduate Name'}
        </h1>
        <p className="text-sm font-semibold tracking-wide uppercase mt-0.5" style={{ color: primary }}>
          {personalInfo.jobTitle || 'Recent Graduate / Entry-Level Professional'}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 mt-2">
          {personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" />{personalInfo.email}</span>}
          {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5" />{personalInfo.phone}</span>}
          {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{personalInfo.location}</span>}
          {personalInfo.linkedin && <span className="flex items-center gap-1"><LinkedinIcon className="w-3.5 h-3.5" />{personalInfo.linkedin}</span>}
          {personalInfo.portfolio && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5" />{personalInfo.portfolio}</span>}
          {personalInfo.extraDetails?.map((item) =>
            item.title || item.description ? (
              <span key={item.id} className="flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5" />
                <span>
                  {item.title ? `${item.title}: ` : ''}
                  {item.description}
                </span>
              </span>
            ) : null
          )}
        </div>
      </div>

      {orderedKeys.map((key) => sectionsMap[key])}
    </div>
  )
}
