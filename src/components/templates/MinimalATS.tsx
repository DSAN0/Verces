import React from 'react'
import { CVData } from '../../types/cv'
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

export const MinimalATS: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections } = data
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const headingCls = 'font-bold uppercase tracking-wider text-black border-b border-black pb-0.5 mb-2 text-xs'

  const sectionsMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <div key="summary" className="mb-4">
        <h2 className={headingCls}>PROFESSIONAL SUMMARY</h2>
        <p className="cv-item leading-relaxed text-justify text-black whitespace-pre-line">{summary}</p>
      </div>
    ) : null,

    skills: skillGroups.length > 0 ? (
      <div key="skills" className="mb-4">
        <h2 className={headingCls}>CORE SKILLS & TECHNOLOGIES</h2>
        <div className="space-y-1">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && <span className="font-bold">{group.category}: </span>}
              <span>{group.items.join(', ')}</span>
            </div>
          ))}
        </div>
      </div>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <div key="experience" className="mb-4">
        <h2 className={headingCls}>PROFESSIONAL EXPERIENCE</h2>
        <div className="space-y-3">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold gap-2">
                <span>{exp.company}{exp.company && exp.role ? ' — ' : ''}{exp.role}</span>
                <span className="shrink-0">{formatDateRange(exp.startDate, exp.endDate, exp.current)}</span>
              </div>
              {exp.location && <div className="italic text-gray-700">{exp.location}</div>}
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1 space-y-0.5">
                  {exp.responsibilities.filter(Boolean).map((r, i) => (
                    <li key={i} className="leading-relaxed whitespace-pre-line">{r}</li>
                  ))}
                </ul>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : null,

    education: education && education.length > 0 ? (
      <div key="education" className="mb-4">
        <h2 className={headingCls}>EDUCATION</h2>
        <div className="space-y-2">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold gap-2">
                <span>{edu.institution}</span>
                <span className="shrink-0">{formatDateRange(edu.startDate, edu.endDate, edu.current)}</span>
              </div>
              <div>{edu.degree} {edu.field && `in ${edu.field}`}</div>
              {edu.grade && <div className="italic text-gray-800">{edu.grade}</div>}
              {edu.description && <p className="mt-0.5 whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </div>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <div key="projects" className="mb-4">
        <h2 className={headingCls}>PROJECTS</h2>
        <div className="space-y-2.5">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item">
                <div className="flex justify-between items-baseline font-bold gap-2">
                  <span>{proj.name}</span>
                  {projDate && <span className="font-normal text-gray-700 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <p className="text-gray-800 text-[11px] mt-0.5">
                    Tools & Technologies: {proj.technologies.join(', ')}
                  </p>
                )}
                {proj.projectUrl && (
                  <a
                    href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`}
                    target="_blank"
                    rel="noreferrer"
                    className="underline text-[11px] font-normal text-gray-800 break-all block mt-0.5"
                  >
                    {proj.projectUrl}
                  </a>
                )}
              </div>
            )
          })}
        </div>
      </div>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <div key="certifications" className="mb-4">
        <h2 className={headingCls}>CERTIFICATIONS</h2>
        <ul className="space-y-1.5">
          {certifications.map((c) => (
            <li key={c.id} className="cv-item">
              <div className="flex justify-between items-baseline gap-2">
                <span>
                  <span className="font-semibold">{c.name}</span>
                  {c.issuer && ` — ${c.issuer}`}
                </span>
                {c.date && <span className="text-gray-700 shrink-0">{formatCVDate(c.date)}</span>}
              </div>
              {c.description && <p className="text-gray-700 whitespace-pre-line">{c.description}</p>}
              {c.url && <div className="underline text-[11px]">{c.url}</div>}
            </li>
          ))}
        </ul>
      </div>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <div key="languages" className="mb-4">
        <h2 className={headingCls}>LANGUAGES</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1.5">
          {languages.map((l) => (
            <div key={l.id} className="cv-item flex justify-between">
              <span className="font-semibold">{l.language}</span>
              <span className="text-gray-700">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </div>
    ) : null,

    achievements: achievements && achievements.length > 0 ? (
      <div key="achievements" className="mb-4">
        <h2 className={headingCls}>ACHIEVEMENTS</h2>
        <div className="space-y-1.5">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <span className="font-bold">{a.title}</span>
              {a.date && <span> ({formatCVDate(a.date)})</span>}
              {a.description && <p className="whitespace-pre-line">{a.description}</p>}
              {a.link && (
                <a href={a.link.startsWith('http') ? a.link : `https://${a.link}`} target="_blank" rel="noreferrer" className="underline text-[11px] break-all block mt-0.5">
                  {a.link}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : null,

    references: references && references.length > 0 ? (
      <div key="references" className="mb-4 pt-2 border-t border-black">
        <h2 className={headingCls}>REFERENCES</h2>
        <div className="grid grid-cols-2 gap-3">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold">{r.name}</div>
              <div>{r.position}{r.organization ? `, ${r.organization}` : ''}</div>
              {r.email && <div>{r.email}</div>}
              {r.phone && <div>{r.phone}</div>}
            </div>
          ))}
        </div>
      </div>
    ) : null,
  }

  for (const cs of customSections || []) {
    sectionsMap[`custom:${cs.id}`] = renderCustomSectionBlock(cs, '#000000', headingCls)
  }

  return (
    <div className="w-full bg-white text-black p-8 sm:p-12 max-w-[210mm] mx-auto min-h-[297mm] text-xs leading-normal">
      {/* Header */}
      <div className="text-center pb-4 mb-4 border-b border-black">
        <h1 className="text-2xl font-bold tracking-tight uppercase text-black mb-1">
          {personalInfo.fullName || 'YOUR FULL NAME'}
        </h1>
        <p className="font-semibold text-gray-800 uppercase tracking-wide mb-2">
          {personalInfo.jobTitle || 'PROFESSIONAL TITLE'}
        </p>

        <div className="flex flex-wrap justify-center items-center gap-x-3 gap-y-1 text-black font-medium">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>• {personalInfo.phone}</span>}
          {personalInfo.location && <span>• {personalInfo.location}</span>}
          {personalInfo.linkedin && <span>• {personalInfo.linkedin}</span>}
          {personalInfo.portfolio && <span>• {personalInfo.portfolio}</span>}
          {personalInfo.extraDetails?.map((item) =>
            item.title || item.description ? (
              <span key={item.id}>
                • {item.title ? `${item.title}: ` : ''}
                {item.description}
              </span>
            ) : null
          )}
        </div>
      </div>

      {orderedKeys.map((key) => sectionsMap[key])}
    </div>
  )
}
