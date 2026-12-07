import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, Link2 } from 'lucide-react'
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

export const ClassicProfessional: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#1e3a8a'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const headingCls = 'text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3 text-slate-900'

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Professional Summary
        </h2>
        <p className="cv-item text-xs leading-relaxed text-slate-700 text-justify whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <section key="experience" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Professional Experience
        </h2>
        <div className="space-y-4">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline text-xs gap-2">
                <div>
                  <span className="font-bold text-slate-900">{exp.role}</span>
                  {exp.company && <span className="text-slate-600"> — {exp.company}</span>}
                  {exp.location && <span className="text-slate-500 italic"> ({exp.location})</span>}
                </div>
                <span className="text-slate-500 font-medium shrink-0 whitespace-nowrap">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1.5 space-y-1 text-xs text-slate-700">
                  {exp.responsibilities.filter(Boolean).map((r, idx) => (
                    <li key={idx} className="leading-snug whitespace-pre-line">{r}</li>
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
          Education
        </h2>
        <div className="space-y-3 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-bold text-slate-900">{edu.degree}</span>
                  {edu.field && <span> in {edu.field}</span>}
                  <div className="text-slate-600">{edu.institution}</div>
                </div>
                <span className="text-slate-500 font-medium shrink-0 whitespace-nowrap">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              {edu.grade && <p className="text-slate-700 mt-0.5 font-medium">{edu.grade}</p>}
              {edu.description && <p className="text-slate-600 mt-0.5 leading-relaxed whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Key Projects
        </h2>
        <div className="space-y-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item">
                <div className="flex justify-between items-baseline gap-2 font-bold text-slate-900">
                  <span>{proj.name}</span>
                  {projDate && <span className="text-[11px] font-medium text-slate-500 shrink-0 whitespace-nowrap">{projDate}</span>}
                </div>
                {proj.description && (
                  <p className="text-slate-700 mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>
                )}
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-slate-500 mt-1 text-[11px]">
                    Technologies: {proj.technologies.join(', ')}
                  </p>
                )}
                {proj.projectUrl && (
                  <a
                    href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="font-normal underline text-[11px] break-all block mt-0.5"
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

    skills: skillGroups.length > 0 ? (
      <section key="skills" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Skills & Competencies
        </h2>
        <div className="text-xs space-y-1.5">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && <span className="font-bold text-slate-800">{group.category}: </span>}
              <span className="text-slate-700">{group.items.join(', ')}</span>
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
        <ul className="space-y-2 text-xs">
          {certifications.map((c) => (
            <li key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-bold text-slate-900">{c.name}</span>
                  {c.issuer && <span className="text-slate-600"> — {c.issuer}</span>}
                </div>
                {c.date && <span className="text-slate-500 text-[11px] shrink-0 whitespace-nowrap">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-slate-600 mt-0.5 leading-relaxed whitespace-pre-line">{c.description}</p>}
              {c.url && (
                <a
                  href={c.url.startsWith('http') ? c.url : `https://${c.url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] underline break-all"
                  style={{ color: primary }}
                >
                  {c.url}
                </a>
              )}
            </li>
          ))}
        </ul>
      </section>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <section key="languages" className="mb-6">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          Languages
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          {languages.map((l) => (
            <div key={l.id} className="cv-item flex justify-between border-b border-slate-100 pb-1">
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
          Achievements
        </h2>
        <div className="space-y-2 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <span className="font-bold text-slate-900">{a.title}</span>
                {a.date && <span className="text-slate-500 text-[11px] shrink-0 whitespace-nowrap">{formatCVDate(a.date)}</span>}
              </div>
              {a.description && <p className="text-slate-600 mt-0.5 whitespace-pre-line">{a.description}</p>}
              {a.link && (
                <a
                  href={a.link.startsWith('http') ? a.link : `https://${a.link}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[11px] underline break-all block mt-0.5"
                  style={{ color: primary }}
                >
                  {a.link}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    references: references && references.length > 0 ? (
      <section key="references" className="mb-6 pt-2">
        <h2 className={headingCls} style={{ borderColor: primary }}>
          References
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {references.map((ref) => (
            <div key={ref.id} className="cv-item text-slate-700">
              <div className="font-bold text-slate-900">{ref.name}</div>
              <div>{ref.position}</div>
              <div className="text-slate-500">{ref.organization}</div>
              {ref.email && <div className="text-[11px]" style={{ color: primary }}>{ref.email}</div>}
              {ref.phone && <div className="text-[11px] text-slate-500">{ref.phone}</div>}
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
      {/* Header */}
      <div className="text-center border-b-2 pb-6 mb-6" style={{ borderColor: primary }}>
        <h1 className="text-3xl font-bold tracking-wide uppercase text-slate-900 mb-1" style={{ color: primary }}>
          {personalInfo.fullName || 'Your Full Name'}
        </h1>
        <p className="text-base font-medium text-slate-600 tracking-wider uppercase mb-3">
          {personalInfo.jobTitle || 'Professional Title'}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-slate-600">
          {personalInfo.email && (
            <span className="flex items-center gap-1">
              <Mail className="w-3.5 h-3.5" />
              {personalInfo.email}
            </span>
          )}
          {personalInfo.phone && (
            <span className="flex items-center gap-1">
              <Phone className="w-3.5 h-3.5" />
              {personalInfo.phone}
            </span>
          )}
          {personalInfo.location && (
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {personalInfo.location}
            </span>
          )}
          {personalInfo.linkedin && (
            <span className="flex items-center gap-1">
              <LinkedinIcon className="w-3.5 h-3.5" />
              {personalInfo.linkedin}
            </span>
          )}
          {personalInfo.portfolio && (
            <span className="flex items-center gap-1">
              <Globe className="w-3.5 h-3.5" />
              {personalInfo.portfolio}
            </span>
          )}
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

      {/* Ordered Sections */}
      {orderedKeys.map((key) => sectionsMap[key])}
    </div>
  )
}
