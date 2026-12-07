import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, Palette, Star, Link2 } from 'lucide-react'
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

export const CreativeTemplate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#8b5cf6'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const sidebarKeys = ['skills', 'languages', 'certifications']
  const orderedSidebarKeys = orderedKeys.filter((k) => sidebarKeys.includes(k))
  const orderedMainKeys = orderedKeys.filter((k) => !sidebarKeys.includes(k))

  const sidebarMap: Record<string, React.ReactNode> = {
    skills: skillGroups.length > 0 ? (
      <div key="skills" className="cv-item">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 border-b border-purple-200 pb-1 mb-2.5 flex items-center gap-1.5">
          <Palette className="w-3.5 h-3.5" style={{ color: primary }} />
          Skills & Tools
        </h3>
        <div className="space-y-2.5">
          {skillGroups.map((group, idx) => (
            <div key={idx}>
              {group.category && (
                <div className="text-[10px] font-bold uppercase text-purple-700 mb-1">{group.category}</div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((s, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded-full bg-purple-100 text-purple-900 font-medium">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <div key="languages" className="cv-item">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 border-b border-purple-200 pb-1 mb-2">
          Languages
        </h3>
        <div className="space-y-1 text-xs text-slate-700">
          {languages.map((l) => (
            <div key={l.id} className="flex justify-between gap-2">
              <span className="font-medium">{l.language}</span>
              <span className="text-[10px] text-slate-500 text-right">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </div>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <div key="certifications" className="cv-item">
        <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 border-b border-purple-200 pb-1 mb-2">
          Certifications
        </h3>
        <div className="space-y-2 text-xs text-slate-700">
          {certifications.map((c) => (
            <div key={c.id}>
              <div className="font-semibold text-slate-900 text-[11px]">{c.name}</div>
              {(c.issuer || c.date) && (
                <div className="text-[10px] text-slate-500">
                  {c.issuer}{c.date ? ` (${formatCVDate(c.date)})` : ''}
                </div>
              )}
              {c.description && <p className="text-[10px] text-slate-600 mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && (
                <a href={c.url.startsWith('http') ? c.url : `https://${c.url}`} target="_blank" rel="noreferrer" className="text-[10px] underline" style={{ color: primary }}>
                  {c.url}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : null,
  }

  const mainHeadingCls = 'text-xs font-bold uppercase tracking-widest text-slate-900 border-b-2 pb-1 mb-3'

  const mainMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="cv-item bg-gradient-to-r from-purple-500/10 to-transparent p-4 rounded-xl border-l-4" style={{ borderColor: primary }}>
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-1 flex items-center gap-1.5">
          <Star className="w-3.5 h-3.5" style={{ color: primary }} />
          Creative Manifesto
        </h2>
        <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <section key="experience">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Career Journey
        </h2>
        <div className="space-y-4 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between font-bold text-slate-900 gap-2">
                <span className="text-sm">{exp.role}</span>
                <span className="text-slate-500 font-normal text-[11px] shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.company && <div className="font-medium text-[11px]" style={{ color: primary }}>{exp.company}</div>}
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1.5 space-y-1 text-slate-600 leading-relaxed">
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
      <section key="projects">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Selected Works
        </h2>
        <div className="grid grid-cols-1 gap-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item p-3 rounded-lg border border-purple-100 bg-purple-50/20">
                <div className="flex justify-between font-bold text-slate-900 gap-2">
                  <span className="text-sm">{proj.name}</span>
                  {projDate && <span className="text-[10px] font-normal text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded bg-purple-100/60 text-purple-900 font-medium">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
                {proj.projectUrl && (
                  <a href={proj.projectUrl.startsWith('http') ? proj.projectUrl : `https://${proj.projectUrl}`} target="_blank" rel="noreferrer" className="underline text-[11px] break-all block mt-1.5" style={{ color: primary }}>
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
      <section key="education">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Education
        </h2>
        <div className="space-y-2 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between font-bold text-slate-900 gap-2">
                <span>{edu.degree}{edu.field ? ` in ${edu.field}` : ''}</span>
                <span className="text-slate-400 text-[10px] font-normal shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-slate-500 text-[11px]">{edu.institution}</div>
              {edu.grade && <div className="text-slate-600 text-[11px]">{edu.grade}</div>}
              {edu.description && <p className="text-slate-600 text-[11px] whitespace-pre-line">{edu.description}</p>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Honors
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <div className="font-bold text-slate-900">{a.title}</div>
              {a.description && <div className="text-slate-500 text-[11px] whitespace-pre-line">{a.description}</div>}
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
      <section key="references" className="pt-2 border-t text-xs">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          References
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
    mainMap[`custom:${cs.id}`] = renderCustomSectionBlock(cs, primary, mainHeadingCls, { borderColor: primary })
  }

  return (
    <div className="w-full bg-white text-slate-800 max-w-[210mm] mx-auto flex flex-col md:flex-row" style={{ minHeight: 'inherit' }}>
      {/* Creative Sidebar */}
      <div className="w-full md:w-[35%] bg-gradient-to-b from-purple-50 via-slate-50 to-indigo-50 p-6 md:p-8 border-r border-purple-100 flex flex-col justify-between">
        <div className="space-y-6">
          {theme.showPhoto && personalInfo.photoUrl && (
            <div className="flex justify-center mb-2">
              <div className="relative p-1 rounded-full bg-gradient-to-tr from-purple-500 to-indigo-400 shadow-lg">
                <img
                  src={personalInfo.photoUrl}
                  alt={personalInfo.fullName}
                  className="w-28 h-28 rounded-full object-cover border-2 border-white"
                />
              </div>
            </div>
          )}

          <div className="text-center md:text-left">
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight">
              {personalInfo.fullName || 'Creative Name'}
            </h1>
            <p className="text-xs font-bold uppercase tracking-wider mt-1" style={{ color: primary }}>
              {personalInfo.jobTitle || 'UI/UX & Visual Designer'}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-purple-900 border-b border-purple-200 pb-1 mb-2.5">
              Connect
            </h3>
            <div className="space-y-2 text-xs text-slate-600">
              {personalInfo.email && <div className="flex items-start gap-2 break-words"><Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} /><span className="min-w-0 break-words">{personalInfo.email}</span></div>}
              {personalInfo.phone && <div className="flex items-start gap-2"><Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} /><span>{personalInfo.phone}</span></div>}
              {personalInfo.location && <div className="flex items-start gap-2"><MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} /><span>{personalInfo.location}</span></div>}
              {personalInfo.portfolio && <div className="flex items-start gap-2 break-words"><Globe className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} /><span className="min-w-0 break-words">{personalInfo.portfolio}</span></div>}
              {personalInfo.linkedin && <div className="flex items-start gap-2 break-words"><LinkedinIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} /><span className="min-w-0 break-words">{personalInfo.linkedin}</span></div>}
              {personalInfo.extraDetails?.map((item) =>
                item.title || item.description ? (
                  <div key={item.id} className="flex items-start gap-2 break-words">
                    <Link2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                    <span className="min-w-0 break-words">
                      {item.title ? <strong className="text-slate-800">{item.title}: </strong> : null}
                      {item.description}
                    </span>
                  </div>
                ) : null
              )}
            </div>
          </div>

          {orderedSidebarKeys.map((key) => sidebarMap[key])}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="w-full md:w-[65%] p-6 md:p-8 space-y-6">
        {orderedMainKeys.map((key) => mainMap[key])}
      </div>
    </div>
  )
}
