import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, Briefcase, GraduationCap, Award, Wrench, Link2 } from 'lucide-react'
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

export const ModernCorporate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#2563eb'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const sidebarKeys = ['skills', 'languages', 'certifications']
  const orderedSidebarKeys = orderedKeys.filter((k) => sidebarKeys.includes(k))
  const orderedMainKeys = orderedKeys.filter((k) => !sidebarKeys.includes(k))

  const sidebarMap: Record<string, React.ReactNode> = {
    skills: skillGroups.length > 0 ? (
      <div key="skills" className="cv-item">
        <h3 className="text-xs uppercase tracking-widest font-bold pb-1 mb-3 text-slate-300 border-b border-slate-700">
          Core Skills
        </h3>
        <div className="space-y-3">
          {skillGroups.map((group, idx) => (
            <div key={idx}>
              {group.category && (
                <div className="text-[11px] font-semibold text-slate-400 mb-1.5 uppercase tracking-wider">
                  {group.category}
                </div>
              )}
              <div className="flex flex-wrap gap-1.5">
                {group.items.map((s, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-slate-200 border border-slate-700">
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
        <h3 className="text-xs uppercase tracking-widest font-bold pb-1 mb-3 text-slate-300 border-b border-slate-700">
          Languages
        </h3>
        <div className="space-y-1.5 text-xs">
          {languages.map((l) => (
            <div key={l.id} className="flex justify-between text-slate-300 gap-2">
              <span className="font-medium">{l.language}</span>
              <span className="text-[10px] text-slate-400 text-right">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </div>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <div key="certifications" className="cv-item">
        <h3 className="text-xs uppercase tracking-widest font-bold pb-1 mb-3 text-slate-300 border-b border-slate-700">
          Certifications
        </h3>
        <div className="space-y-2.5 text-xs">
          {certifications.map((c) => (
            <div key={c.id}>
              <div className="font-semibold text-slate-200">{c.name}</div>
              {(c.issuer || c.date) && (
                <div className="text-[10px] text-slate-400">
                  {c.issuer}{c.date ? ` (${formatCVDate(c.date)})` : ''}
                </div>
              )}
              {c.description && <p className="text-[10px] text-slate-300 mt-0.5 whitespace-pre-line">{c.description}</p>}
              {c.url && (
                <a
                  href={c.url.startsWith('http') ? c.url : `https://${c.url}`}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[10px] text-blue-300 underline break-all"
                >
                  {c.url}
                </a>
              )}
            </div>
          ))}
        </div>
      </div>
    ) : null,
  }

  const mainHeadingCls = 'text-xs font-bold uppercase tracking-widest text-slate-900 mb-3 flex items-center gap-1.5'

  const mainMap: Record<string, React.ReactNode> = {
    summary: summary ? (
      <section key="summary" className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2 flex items-center gap-1.5">
          <Briefcase className="w-3.5 h-3.5" style={{ color: primary }} />
          Executive Summary
        </h2>
        <p className="cv-item text-xs leading-relaxed text-slate-600 text-justify whitespace-pre-line">{summary}</p>
      </section>
    ) : null,

    experience: experience && experience.length > 0 ? (
      <section key="experience" className="mb-6">
        <h2 className={mainHeadingCls}>
          <Briefcase className="w-3.5 h-3.5" style={{ color: primary }} />
          Work Experience
        </h2>
        <div className="relative border-l-2 ml-1.5 pl-4 space-y-4" style={{ borderColor: '#e2e8f0' }}>
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item relative">
              <span
                className="absolute -left-[23px] top-1 w-2.5 h-2.5 rounded-full bg-white border-2"
                style={{ borderColor: primary }}
              />
              <div className="flex justify-between items-baseline text-xs gap-2">
                <div>
                  <span className="font-bold text-slate-900">{exp.role}</span>
                  {exp.company && <span className="text-slate-600"> • {exp.company}</span>}
                </div>
                <span className="text-[11px] text-slate-500 font-medium shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-3.5 mt-1.5 space-y-1 text-xs text-slate-600">
                  {exp.responsibilities.filter(Boolean).map((r, i) => (
                    <li key={i} className="leading-snug whitespace-pre-line">{r}</li>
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
        <h2 className={mainHeadingCls}>
          <GraduationCap className="w-3.5 h-3.5" style={{ color: primary }} />
          Education
        </h2>
        <div className="space-y-3 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                <span>{edu.degree} {edu.field && `in ${edu.field}`}</span>
                <span className="text-[11px] text-slate-500 font-normal shrink-0">
                  {formatDateRange(edu.startDate, edu.endDate, edu.current)}
                </span>
              </div>
              <div className="text-slate-600 font-medium">{edu.institution}</div>
              {edu.grade && <div className="text-slate-500 text-[11px] mt-0.5">{edu.grade}</div>}
              {edu.description && <div className="text-slate-600 text-[11px] mt-0.5 leading-relaxed whitespace-pre-line">{edu.description}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    projects: projects && projects.length > 0 ? (
      <section key="projects" className="mb-6">
        <h2 className={mainHeadingCls}>
          <Wrench className="w-3.5 h-3.5" style={{ color: primary }} />
          Featured Projects
        </h2>
        <div className="space-y-3 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item border-l-2 pl-3" style={{ borderColor: primary }}>
                <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                  <span>{proj.name}</span>
                  {projDate && <span className="text-[10px] font-medium text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && (
                  <p className="text-slate-600 mt-0.5 leading-relaxed whitespace-pre-line">{proj.description}</p>
                )}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-1">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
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
                    className="text-blue-600 font-normal underline text-[11px] break-all block mt-1"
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

    achievements: achievements && achievements.length > 0 ? (
      <section key="achievements" className="mb-6">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2 flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5" style={{ color: primary }} />
          Key Achievements
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((ach) => (
            <div key={ach.id} className="cv-item">
              <span className="font-bold text-slate-900">{ach.title}</span>
              {ach.date && <span className="text-slate-500 text-[11px]"> ({formatCVDate(ach.date)})</span>}
              <p className="text-slate-600 mt-0.5 whitespace-pre-line">{ach.description}</p>
              {ach.link && (
                <a href={ach.link.startsWith('http') ? ach.link : `https://${ach.link}`} target="_blank" rel="noreferrer" className="text-blue-600 underline text-[11px] break-all block mt-0.5">
                  {ach.link}
                </a>
              )}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    references: references && references.length > 0 ? (
      <section key="references" className="pt-3 mb-6 border-t text-xs">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-2">
          References
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
          {references.map((r) => (
            <div key={r.id} className="cv-item">
              <div className="font-bold text-slate-900">{r.name}</div>
              <div className="text-[11px]">{r.position}</div>
              <div className="text-[11px] text-slate-500">{r.organization}</div>
              {r.email && <div className="text-[11px] text-blue-600">{r.email}</div>}
              {r.phone && <div className="text-[11px] text-slate-500">{r.phone}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,
  }

  for (const cs of customSections || []) {
    mainMap[`custom:${cs.id}`] = renderCustomSectionBlock(
      cs,
      primary,
      'text-xs font-bold uppercase tracking-widest text-slate-900 mb-3 border-b border-slate-200 pb-1'
    )
  }

  return (
    <div className="w-full bg-white text-slate-800 max-w-[210mm] mx-auto flex flex-col md:flex-row" style={{ minHeight: 'inherit' }}>
      {/* Left Sidebar (33% width) */}
      <div
        className="w-full md:w-1/3 bg-slate-900 text-slate-100 p-6 md:p-8 flex flex-col justify-between"
        style={{ borderRight: `3px solid ${primary}` }}
      >
        <div className="space-y-6">
          {/* Photo */}
          {theme.showPhoto && personalInfo.photoUrl && (
            <div className="flex justify-center mb-4">
              <img
                src={personalInfo.photoUrl}
                alt={personalInfo.fullName}
                className="w-28 h-28 rounded-full object-cover border-2 shadow-md"
                style={{ borderColor: primary }}
              />
            </div>
          )}

          {/* Contact Details */}
          <div>
            <h3 className="text-xs uppercase tracking-widest font-bold pb-1 mb-3 text-slate-300 border-b border-slate-700">
              Contact
            </h3>
            <div className="space-y-2 text-xs text-slate-300">
              {personalInfo.email && (
                <div className="flex items-start gap-2 break-words">
                  <Mail className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <span className="min-w-0 break-words">{personalInfo.email}</span>
                </div>
              )}
              {personalInfo.phone && (
                <div className="flex items-start gap-2">
                  <Phone className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <span>{personalInfo.phone}</span>
                </div>
              )}
              {personalInfo.location && (
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <span>{personalInfo.location}</span>
                </div>
              )}
              {personalInfo.linkedin && (
                <div className="flex items-start gap-2 break-words">
                  <LinkedinIcon className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <span className="min-w-0 break-words">{personalInfo.linkedin}</span>
                </div>
              )}
              {personalInfo.portfolio && (
                <div className="flex items-start gap-2 break-words">
                  <Globe className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                  <span className="min-w-0 break-words">{personalInfo.portfolio}</span>
                </div>
              )}
              {personalInfo.extraDetails?.map((item) =>
                item.title || item.description ? (
                  <div key={item.id} className="flex items-start gap-2 break-words">
                    <Link2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: primary }} />
                    <span className="min-w-0 break-words">
                      {item.title ? <strong className="text-slate-200">{item.title}: </strong> : null}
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

      {/* Right Content Area (67% width) */}
      <div className="w-full md:w-2/3 p-6 md:p-8 flex flex-col justify-between">
        <div>
          {/* Header */}
          <div className="border-b-2 pb-4 mb-6" style={{ borderColor: primary }}>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
              {personalInfo.fullName || 'Your Full Name'}
            </h1>
            <p className="text-sm font-semibold tracking-wide mt-1" style={{ color: primary }}>
              {personalInfo.jobTitle || 'Professional Title'}
            </p>
          </div>

          {orderedMainKeys.map((key) => mainMap[key])}
        </div>
      </div>
    </div>
  )
}
