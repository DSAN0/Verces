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

export const ElegantProfessional: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#b45309'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const renderHeading = (label: string) => (
    <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900 border-b border-stone-300 pb-1 mb-4 flex items-center justify-between">
      <span>{label}</span>
      <span className="w-12 h-px" style={{ backgroundColor: primary }} />
    </h2>
  )

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="cv-item mb-7 max-w-2xl mx-auto text-center">
        <p className="text-xs leading-relaxed text-stone-600 italic text-justify whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <section key="experience" className="mb-7">
        {renderHeading('Professional History')}
        <div className="space-y-4 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-bold text-stone-900">{exp.role}</span>
                  {exp.company && <span className="text-stone-600"> — {exp.company}</span>}
                </div>
                <span className="text-stone-400 text-[11px] font-medium shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1.5 space-y-1 text-stone-600 leading-relaxed">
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
      <section key="education" className="mb-7">
        {renderHeading('Education')}
        <div className="space-y-3 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-stone-900 gap-2">
                <span>{edu.degree} {edu.field && `in ${edu.field}`}</span>
                <span className="text-stone-400 font-normal text-[11px] shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-stone-500">{edu.institution}</div>
              {edu.grade && <div className="text-stone-600 text-[11px] mt-0.5">{edu.grade}</div>}
              {edu.description && <p className="text-stone-600 text-[11px] mt-0.5 whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-7">
        {renderHeading('Selected Projects')}
        <div className="space-y-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item">
                <div className="flex justify-between font-bold text-stone-900 gap-2">
                  <span>{proj.name}</span>
                  {projDate && <span className="text-stone-400 font-normal text-[11px] shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-stone-600 mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-stone-400 text-[11px] mt-0.5">Technologies: {proj.technologies.join(', ')}</p>
                )}
                {proj.projectUrl && (
                  <a href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`} target="_blank" rel="noreferrer" className="text-[11px] underline font-normal break-all block mt-0.5" style={{ color: primary }}>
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
      <section key="skills" className="mb-7">
        {renderHeading('Expertise & Skills')}
        <div className="space-y-1.5 text-xs text-stone-600 leading-relaxed">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && <span className="font-bold text-stone-800">{group.category}: </span>}
              <span>{group.items.join('  •  ')}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <section key="certifications" className="mb-7">
        {renderHeading('Certifications')}
        <div className="space-y-2 text-xs text-stone-600">
          {certifications.map((c) => (
            <div key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <div>
                  <span className="font-semibold text-stone-800">{c.name}</span>
                  {c.issuer && <span> — {c.issuer}</span>}
                </div>
                {c.date && <span className="text-stone-400 text-[11px] shrink-0">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-stone-600 text-[11px] mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && <a href={c.url.startsWith('http') ? c.url : `https://${c.url}`} target="_blank" rel="noreferrer" className="text-[11px] underline" style={{ color: primary }}>{c.url}</a>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <section key="languages" className="mb-7">
        {renderHeading('Languages')}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-xs">
          {languages.map((l) => (
            <div key={l.id} className="cv-item flex justify-between text-stone-700">
              <span className="font-medium">{l.language}</span>
              <span className="text-stone-500">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements" className="mb-7">
        {renderHeading('Achievements')}
        <div className="space-y-1.5 text-xs text-stone-600">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <span className="font-bold text-stone-900">{a.title}</span>
              {a.date && <span className="text-stone-400 text-[11px]"> ({formatCVDate(a.date)})</span>}
              {a.description && <p className="whitespace-pre-line">{a.description}</p>}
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
      <section key="references" className="mb-7 pt-4 border-t border-stone-200 text-xs">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-stone-900 mb-2">
          Professional References
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-stone-600">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold text-stone-900">{r.name}</div>
              <div>{r.position}{r.organization ? `, ${r.organization}` : ''}</div>
              {r.email && <div className="text-[11px]" style={{ color: primary }}>{r.email}</div>}
              {r.phone && <div className="text-[11px] text-stone-500">{r.phone}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
  }

  for (const cs of customSections || []) {
    sectionsMap[`custom:${cs.id}`] = renderCustomSectionBlock(
      cs,
      primary,
      'text-xs font-semibold uppercase tracking-widest text-stone-900 border-b border-stone-300 pb-1 mb-4'
    )
  }

  return (
    <div className="w-full bg-white text-stone-800 p-8 sm:p-14 max-w-[210mm] mx-auto min-h-[297mm]">
      {/* Refined Header */}
      <div className="text-center pb-6 mb-8 border-b border-stone-200">
        <h1 className="text-3xl sm:text-4xl font-light tracking-wide text-stone-900 mb-1">
          {personalInfo.fullName || 'Candidate Full Name'}
        </h1>
        <p className="text-xs uppercase tracking-widest font-semibold mt-1" style={{ color: primary }}>
          {personalInfo.jobTitle || 'Senior Consultant'}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-x-4 gap-y-1 text-xs text-stone-500 mt-3 pt-3 border-t border-stone-100 max-w-xl mx-auto">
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
