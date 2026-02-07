
import React, { forwardRef } from 'react';
import { ResumeData } from '../types';

interface PreviewProps {
  data: ResumeData;
}

export const ResumePreview = forwardRef<HTMLDivElement, PreviewProps>(({ data }, ref) => {
  const { personalInfo, summary, experiences, education, skills, projects, achievements } = data;

  // Reusable Section Header with a separate line and top-margin for spacing
  const SectionHeader = ({ title }: { title: string }) => (
    <div className="mt-8 mb-5">
      <h2 className="text-[14px] font-bold uppercase tracking-[0.2em] text-gray-900 mb-0">{title}</h2>
      {/* 
        Explicit clearance between text and line. 
        Using a div with height instead of a border avoids sub-pixel overlap (strike-through artifact) in html2canvas.
      */}
      <div className="h-[0.75px] bg-gray-400 w-full mt-2.5"></div>
    </div>
  );

  return (
    <div 
      ref={ref}
      className="bg-white text-gray-900 p-12 shadow-2xl rounded-sm mx-auto min-h-[1123px] w-[794px] flex flex-col font-serif origin-top"
      style={{ wordBreak: 'break-word', position: 'relative' }}
    >
      {/* Header Section */}
      <div className="text-center space-y-1 mb-4">
        <h1 className="text-4xl font-bold uppercase tracking-[0.25em] mb-1 text-gray-900">
          {personalInfo.fullName || 'YOUR NAME'}
        </h1>
        <p className="text-lg font-medium text-gray-600 uppercase tracking-widest">
          {personalInfo.jobTitle || 'PROFESSIONAL TITLE'}
        </p>
        <div className="flex flex-wrap justify-center gap-x-3 gap-y-1 text-[13px] text-gray-500 font-sans pt-2">
          {personalInfo.email && <span>{personalInfo.email}</span>}
          {personalInfo.phone && <span>{personalInfo.email && '•'} {personalInfo.phone}</span>}
          {personalInfo.location && <span>{(personalInfo.email || personalInfo.phone) && '•'} {personalInfo.location}</span>}
          {personalInfo.website && <span>{(personalInfo.email || personalInfo.phone || personalInfo.location) && '•'} {personalInfo.website}</span>}
        </div>
      </div>

      {/* Main Header Line - Large Separation */}
      <div className="h-[2px] bg-gray-900 w-full mb-6 mt-4"></div>

      {/* Summary Section */}
      {summary && (
        <section>
          <SectionHeader title="Professional Profile" />
          <p className="text-[13px] text-gray-800 leading-relaxed text-justify italic px-1">
            {summary}
          </p>
        </section>
      )}

      {/* Experience Section */}
      {experiences.length > 0 && (
        <section>
          <SectionHeader title="Experience" />
          <div className="space-y-6">
            {experiences.map(exp => (
              <div key={exp.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-[14px] uppercase tracking-wide text-gray-900">{exp.position}</span>
                  <span className="text-[11px] text-gray-500 italic font-sans">{exp.startDate} — {exp.endDate}</span>
                </div>
                <div className="text-[12px] font-bold text-gray-700 mb-2 uppercase tracking-tight">{exp.company}</div>
                <p className="text-[12px] text-gray-800 whitespace-pre-line leading-relaxed pl-1 text-justify">
                  {exp.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Education Section */}
      {education.length > 0 && (
        <section>
          <SectionHeader title="Education" />
          <div className="space-y-4">
            {education.map(edu => (
              <div key={edu.id} className="flex justify-between items-baseline">
                <div>
                  <div className="font-bold text-[14px] uppercase tracking-wide text-gray-900">{edu.school}</div>
                  <div className="text-[12px] text-gray-700 italic">{edu.degree}</div>
                </div>
                <span className="text-[11px] text-gray-500 italic font-sans">{edu.startDate} — {edu.endDate}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Projects Section */}
      {projects.length > 0 && (
        <section>
          <SectionHeader title="Selected Projects" />
          <div className="space-y-4">
            {projects.map(proj => (
              <div key={proj.id}>
                <div className="flex justify-between items-baseline mb-1">
                  <span className="font-bold text-[14px] uppercase tracking-wide text-gray-900">{proj.name}</span>
                  {proj.link && <span className="text-[11px] text-blue-700 font-sans italic underline">{proj.link}</span>}
                </div>
                <p className="text-[12px] text-gray-800 leading-relaxed pl-1 text-justify">
                  {proj.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Achievements Section - Styled Vertical List */}
      {achievements && achievements.length > 0 && (
        <section>
          <SectionHeader title="Achievements & Certifications" />
          <ul className="flex flex-col gap-y-2 pl-6 list-disc text-[12px] text-gray-800">
            {achievements.map((item, idx) => (
                <li key={idx} className="leading-relaxed">{item}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Skills Section */}
      {skills.length > 0 && (
        <section className="mt-auto pt-8">
          <SectionHeader title="Technical Expertise" />
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-[12px] text-gray-900 font-sans px-1">
             {skills.map((skill, i) => (
               <span key={skill} className="flex items-center">
                 <span className="font-semibold">{skill}</span>
                 {i < skills.length - 1 && <span className="ml-5 text-gray-300">•</span>}
               </span>
             ))}
          </div>
        </section>
      )}
    </div>
  );
});

ResumePreview.displayName = 'ResumePreview';
