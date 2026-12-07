import React from 'react'
import { CVData } from '../../types/cv'
import { Mail, Phone, MapPin, Globe, Target, Layers, Link2 } from 'lucide-react'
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

export const InternshipTemplate: React.FC<Props> = ({ data }) => {
  const { personalInfo, summary, experience, education, projects, skills, certifications, languages, achievements, references, customSections, theme } = data
  const primary = theme.primaryColor || '#6366f1'
  const skillGroups = getSkillGroups(skills)
  const orderedKeys = getOrderedSectionKeys(data)

  const sidebarKeys = ['education', 'skills', 'certifications', 'languages']
  const orderedSidebarKeys = orderedKeys.filter((k) => sidebarKeys.includes(k))
  const orderedMainKeys = orderedKeys.filter((k) => !sidebarKeys.includes(k) && k !== 'summary' && k !== 'references')

  const sidebarMap: Record<string, React.ReactNode> = {
    education: education && education.length > 0 ? (
      <section key="education">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 mb-2.5 border-b-2" style={{ borderColor: primary }}>
          Education
        </h2>
        <div className="space-y-2.5 text-xs">
          {education.map((edu) => (
            <div key={edu.id} className="cv-item">
              <div className="font-bold text-slate-900">{edu.degree}</div>
              {edu.field && <div className="text-slate-700 text-[11px]">{edu.field}</div>}
              <div className="text-slate-500 text-[11px]">{edu.institution}</div>
              <div className="text-slate-400 text-[10px]">{formatDateRange(edu.startDate, edu.endDate, edu.current)}</div>
              {edu.grade && <div className="text-emerald-700 font-semibold text-[11px] mt-0.5">{edu.grade}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    skills: skillGroups.length > 0 ? (
      <section key="skills">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 mb-2.5 border-b-2" style={{ borderColor: primary }}>
          Skills
        </h2>
        <div className="space-y-2 text-xs">
          {skillGroups.map((group, idx) => (
            <div key={idx} className="cv-item">
              {group.category && <span className="font-semibold text-slate-800 text-[11px] block mb-1">{group.category}:</span>}
              <div className="flex flex-wrap gap-1">
                {group.items.map((s, i) => (
                  <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-indigo-50 text-indigo-800 font-medium border border-indigo-100">
                    {s}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    ) : null,

    certifications: certifications && certifications.length > 0 ? (
      <section key="certifications">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 mb-2 border-b-2" style={{ borderColor: primary }}>
          Certificates
        </h2>
        <div className="space-y-2 text-xs">
          {certifications.map((c) => (
            <div key={c.id} className="cv-item">
              <div className="font-semibold text-slate-900 text-[11px]">{c.name}</div>
              <div className="text-slate-500 text-[10px]">
                {c.issuer}{c.date ? ` (${formatCVDate(c.date)})` : ''}
              </div>
              {c.description && <p className="text-slate-600 text-[10px] whitespace-pre-line">{c.description}</p>}
              {c.url && <div className="text-indigo-600 text-[10px] underline break-all">{c.url}</div>}
            </div>
          ))}
        </div>
      </section>
    ) : null,

    languages: languages && languages.length > 0 ? (
      <section key="languages">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 mb-2 border-b-2" style={{ borderColor: primary }}>
          Languages
        </h2>
        <div className="space-y-1 text-xs cv-item">
          {languages.map((l) => (
            <div key={l.id} className="flex justify-between text-slate-700">
              <span className="font-medium text-[11px]">{l.language}</span>
              <span className="text-[10px] text-slate-500">{l.proficiency}</span>
            </div>
          ))}
        </div>
      </section>
    ) : null,
  }

  const mainHeadingCls = 'text-xs font-bold uppercase tracking-wider text-slate-900 pb-1 mb-3 border-b-2 flex items-center gap-1.5'

  const mainMap: Record<string, React.ReactNode> = {
    projects: projects && projects.length > 0 ? (
      <section key="projects">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          <Layers className="w-4 h-4" style={{ color: primary }} />
          Hands-on Projects
        </h2>
        <div className="space-y-3.5 text-xs">
          {projects.map((proj) => {
            const projDate = formatDateRange(proj.startDate, proj.endDate, proj.current)
            return (
              <div key={proj.id} className="cv-item p-3 rounded-lg border border-slate-200">
                <div className="flex justify-between items-baseline font-bold text-slate-900 gap-2">
                  <span className="text-sm">{proj.name}</span>
                  {projDate && <span className="text-[10px] font-normal text-slate-500 shrink-0">{projDate}</span>}
                </div>
                {proj.description && <p className="text-slate-600 mt-1 leading-relaxed whitespace-pre-line">{proj.description}</p>}
                {proj.technologies && proj.technologies.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {proj.technologies.map((t, idx) => (
                      <span key={idx} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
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
                    className="text-indigo-600 font-normal underline text-[11px] break-all block mt-1.5"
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

    experience: experience && experience.length > 0 ? (
      <section key="experience">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Work Experience & Leadership
        </h2>
        <div className="space-y-3 text-xs">
          {experience.map((exp) => (
            <div key={exp.id} className="cv-item">
              <div className="flex justify-between font-bold text-slate-900 gap-2">
                <span>{exp.role}{exp.company ? ` — ${exp.company}` : ''}</span>
                <span className="text-slate-500 font-normal text-[11px] shrink-0">
                  {formatDateRange(exp.startDate, exp.endDate, exp.current)}
                </span>
              </div>
              {exp.responsibilities && exp.responsibilities.filter(Boolean).length > 0 && (
                <ul className="list-disc list-outside ml-4 mt-1 space-y-0.5 text-slate-600">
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
      <section key="achievements">
        <h2 className={mainHeadingCls} style={{ borderColor: primary }}>
          Achievements
        </h2>
        <div className="space-y-1.5 text-xs">
          {achievements.map((a) => (
            <div key={a.id} className="cv-item">
              <div className="font-bold text-slate-900">{a.title}</div>
              {a.description && <p className="text-slate-600 whitespace-pre-line">{a.description}</p>}
              {a.link && (
                <a href={a.link.startsWith('http') ? a.link : `https://${a.link}`} target="_blank" rel="noreferrer" className="text-indigo-600 underline text-[11px] break-all block mt-0.5">
                  {a.link}
                </a>
              )}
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
    <div className="w-full bg-white text-slate-800 p-8 sm:p-12 max-w-[210mm] mx-auto min-h-[297mm]">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 rounded-xl mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 mb-2">
              Internship & Early Career Applicant
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {personalInfo.fullName || 'Student Name'}
            </h1>
            <p className="text-sm text-indigo-200 font-medium mt-0.5">
              {personalInfo.jobTitle || 'Undergraduate / Aspiring Professional'}
            </p>
          </div>

          {theme.showPhoto && personalInfo.photoUrl && (
            <img
              src={personalInfo.photoUrl}
              alt={personalInfo.fullName}
              className="w-20 h-20 rounded-lg object-cover border-2 border-indigo-400/50 shadow"
            />
          )}
        </div>

        {/* Contact Strip */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-300 mt-4 pt-3 border-t border-slate-800">
          {personalInfo.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5 text-indigo-400" />{personalInfo.email}</span>}
          {personalInfo.phone && <span className="flex items-center gap-1"><Phone className="w-3.5 h-3.5 text-indigo-400" />{personalInfo.phone}</span>}
          {personalInfo.location && <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5 text-indigo-400" />{personalInfo.location}</span>}
          {personalInfo.linkedin && <span className="flex items-center gap-1"><LinkedinIcon className="w-3.5 h-3.5 text-indigo-400" />{personalInfo.linkedin}</span>}
          {personalInfo.portfolio && <span className="flex items-center gap-1"><Globe className="w-3.5 h-3.5 text-indigo-400" />{personalInfo.portfolio}</span>}
          {personalInfo.extraDetails?.map((item) =>
            item.title || item.description ? (
              <span key={item.id} className="flex items-center gap-1">
                <Link2 className="w-3.5 h-3.5 text-indigo-400" />
                <span>
                  {item.title ? `${item.title}: ` : ''}
                  {item.description}
                </span>
              </span>
            ) : null
          )}
        </div>
      </div>

      {/* Internship Objective */}
      {summary && (
        <section className="cv-item mb-6 bg-indigo-50/60 p-4 rounded-lg border border-indigo-100">
          <h2 className="text-xs font-bold uppercase tracking-wider text-indigo-900 mb-1.5 flex items-center gap-1.5">
            <Target className="w-3.5 h-3.5 text-indigo-600" />
            Internship Objective
          </h2>
          <p className="text-xs leading-relaxed text-slate-700 whitespace-pre-line">{summary}</p>
        </section>
      )}

      {/* 2-Column Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
        <div className="md:col-span-2 space-y-6">
          {orderedMainKeys.map((key) => mainMap[key])}
        </div>
        <div className="space-y-6">
          {orderedSidebarKeys.map((key) => sidebarMap[key])}
        </div>
      </div>

      {/* References */}
      {references && references.length > 0 && (
        <section className="pt-3 border-t text-xs">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-900 mb-2">
            References
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-slate-700">
            {references.map((r) => (
              <div key={r.id} className="cv-item">
                <div className="font-bold text-slate-900">{r.name}</div>
                <div>{r.position}{r.organization ? `, ${r.organization}` : ''}</div>
                {r.email && <div className="text-indigo-600 text-[11px]">{r.email}</div>}
                {r.phone && <div className="text-slate-500 text-[11px]">{r.phone}</div>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
