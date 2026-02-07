
import React, { useState } from 'react';
import { ResumeData, Experience, Education, Project } from '../types';
import { improveDescription } from '../services/geminiService';

interface SectionProps {
  data: ResumeData;
  updateData: (newData: Partial<ResumeData>) => void;
}

// Fixed: Added explicit text-gray-900 for light mode and darker border-gray-400
const inputBaseClass = "w-full p-2 border border-gray-400 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:bg-white dark:focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all duration-200";
const labelBaseClass = "block text-xs font-bold text-gray-700 dark:text-gray-400 mb-1 uppercase tracking-wider";

export const PersonalForm: React.FC<SectionProps> = ({ data, updateData }) => {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    updateData({ personalInfo: { ...data.personalInfo, [e.target.name]: e.target.value } });
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="text-xl font-bold dark:text-white">Personal Information</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="md:col-span-2">
          <label className={labelBaseClass}>Full Name</label>
          <input name="fullName" type="text" value={data.personalInfo.fullName} onChange={handleChange} className={inputBaseClass} placeholder="Jane Developer" />
        </div>
        <div>
          <label className={labelBaseClass}>Email</label>
          <input name="email" type="email" value={data.personalInfo.email} onChange={handleChange} className={inputBaseClass} placeholder="jane@example.com" />
        </div>
        <div>
          <label className={labelBaseClass}>Phone</label>
          <input name="phone" type="tel" value={data.personalInfo.phone} onChange={handleChange} className={inputBaseClass} placeholder="+1 (555) 123-4567" />
        </div>
        <div className="md:col-span-2">
          <label className={labelBaseClass}>Job Title</label>
          <input name="jobTitle" type="text" value={data.personalInfo.jobTitle} onChange={handleChange} className={inputBaseClass} placeholder="Senior Software Engineer" />
        </div>
        <div>
          <label className={labelBaseClass}>Location</label>
          <input name="location" type="text" value={data.personalInfo.location} onChange={handleChange} className={inputBaseClass} placeholder="Berlin, Germany" />
        </div>
        <div>
          <label className={labelBaseClass}>Portfolio/Website</label>
          <input name="website" type="text" value={data.personalInfo.website} onChange={handleChange} className={inputBaseClass} placeholder="janedev.io" />
        </div>
      </div>
    </div>
  );
};

export const ExperienceForm: React.FC<SectionProps> = ({ data, updateData }) => {
  const [improvingId, setImprovingId] = useState<string | null>(null);

  const addExperience = () => {
    const newExp: Experience = { id: Date.now().toString(), company: '', position: '', startDate: '', endDate: '', description: '' };
    updateData({ experiences: [...data.experiences, newExp] });
  };

  const removeExperience = (id: string) => {
    updateData({ experiences: data.experiences.filter(exp => exp.id !== id) });
  };

  const handleChange = (id: string, field: keyof Experience, value: string) => {
    const updated = data.experiences.map(exp => exp.id === id ? { ...exp, [field]: value } : exp);
    updateData({ experiences: updated });
  };

  const handleImprove = async (id: string, currentText: string) => {
    setImprovingId(id);
    const improved = await improveDescription(currentText);
    handleChange(id, 'description', improved);
    setImprovingId(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold dark:text-white">Experience</h2>
        <button onClick={addExperience} className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm">+ Add Work</button>
      </div>
      {data.experiences.map((exp) => (
        <div key={exp.id} className="p-4 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900/50 relative group transition-all hover:shadow-md">
          <button onClick={() => removeExperience(exp.id)} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">✕</button>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className={labelBaseClass}>Position</label>
              <input type="text" value={exp.position} onChange={(e) => handleChange(exp.id, 'position', e.target.value)} className={inputBaseClass} placeholder="Senior Engineer" />
            </div>
            <div>
              <label className={labelBaseClass}>Company</label>
              <input type="text" value={exp.company} onChange={(e) => handleChange(exp.id, 'company', e.target.value)} className={inputBaseClass} placeholder="Acme Inc" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelBaseClass}>Start Date</label>
                <input type="text" value={exp.startDate} onChange={(e) => handleChange(exp.id, 'startDate', e.target.value)} className={inputBaseClass} placeholder="Jan 2021" />
              </div>
              <div>
                <label className={labelBaseClass}>End Date</label>
                <input type="text" value={exp.endDate} onChange={(e) => handleChange(exp.id, 'endDate', e.target.value)} className={inputBaseClass} placeholder="Present" />
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="flex justify-between items-center mb-1">
                <label className={labelBaseClass}>Responsibilities & Impact</label>
                <button 
                  onClick={() => handleImprove(exp.id, exp.description)}
                  disabled={improvingId === exp.id || !exp.description}
                  className="text-[10px] bg-purple-100 text-purple-700 dark:bg-purple-900/40 dark:text-purple-300 px-2 py-1 rounded-full hover:bg-purple-200 transition disabled:opacity-50 font-bold"
                >
                  {improvingId === exp.id ? 'Improving...' : '✨ AI Improve'}
                </button>
              </div>
              <textarea 
                value={exp.description} 
                onChange={(e) => handleChange(exp.id, 'description', e.target.value)} 
                className={`${inputBaseClass} h-32 text-sm resize-none`} 
                placeholder="• Scaled microservices to 10k RPS&#10;• Mentored 5 junior developers..." 
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export const EducationForm: React.FC<SectionProps> = ({ data, updateData }) => {
    const addEducation = () => {
      const newEdu: Education = { id: Date.now().toString(), school: '', degree: '', startDate: '', endDate: '' };
      updateData({ education: [...data.education, newEdu] });
    };
  
    const removeEducation = (id: string) => {
      updateData({ education: data.education.filter(edu => edu.id !== id) });
    };
  
    const handleChange = (id: string, field: keyof Education, value: string) => {
      const updated = data.education.map(edu => edu.id === id ? { ...edu, [field]: value } : edu);
      updateData({ education: updated });
    };
  
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold dark:text-white">Education</h2>
          <button onClick={addEducation} className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm">+ Add Edu</button>
        </div>
        {data.education.map((edu) => (
          <div key={edu.id} className="p-4 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900/50 relative group transition-all hover:shadow-md">
            <button onClick={() => removeEducation(edu.id)} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">✕</button>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className={labelBaseClass}>University / School</label>
                <input type="text" value={edu.school} onChange={(e) => handleChange(edu.id, 'school', e.target.value)} className={inputBaseClass} placeholder="University of Oxford" />
              </div>
              <div>
                <label className={labelBaseClass}>Degree</label>
                <input type="text" value={edu.degree} onChange={(e) => handleChange(edu.id, 'degree', e.target.value)} className={inputBaseClass} placeholder="B.S. in Computer Science" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelBaseClass}>Year Start</label>
                  <input type="text" value={edu.startDate} onChange={(e) => handleChange(edu.id, 'startDate', e.target.value)} className={inputBaseClass} placeholder="2016" />
                </div>
                <div>
                  <label className={labelBaseClass}>Year End</label>
                  <input type="text" value={edu.endDate} onChange={(e) => handleChange(edu.id, 'endDate', e.target.value)} className={inputBaseClass} placeholder="2020" />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
};

export const ProjectsForm: React.FC<SectionProps> = ({ data, updateData }) => {
    const addProject = () => {
      const newProj: Project = { id: Date.now().toString(), name: '', description: '', link: '' };
      updateData({ projects: [...data.projects, newProj] });
    };
  
    const removeProject = (id: string) => {
      updateData({ projects: data.projects.filter(p => p.id !== id) });
    };
  
    const handleChange = (id: string, field: keyof Project, value: string) => {
      const updated = data.projects.map(p => p.id === id ? { ...p, [field]: value } : p);
      updateData({ projects: updated });
    };
  
    return (
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold dark:text-white">Projects</h2>
          <button onClick={addProject} className="text-sm px-3 py-1.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-sm">+ Add Project</button>
        </div>
        {data.projects.map((proj) => (
          <div key={proj.id} className="p-4 border border-gray-300 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900/50 relative group transition-all hover:shadow-md">
            <button onClick={() => removeProject(proj.id)} className="absolute top-2 right-2 text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg">✕</button>
            <div className="grid grid-cols-1 gap-4">
              <div>
                <label className={labelBaseClass}>Project Name</label>
                <input type="text" value={proj.name} onChange={(e) => handleChange(proj.id, 'name', e.target.value)} className={inputBaseClass} placeholder="AI Image Generator" />
              </div>
              <div>
                <label className={labelBaseClass}>GitHub / Demo Link</label>
                <input type="text" value={proj.link} onChange={(e) => handleChange(proj.id, 'link', e.target.value)} className={inputBaseClass} placeholder="github.com/jane/ai-gen" />
              </div>
              <div>
                <label className={labelBaseClass}>Description</label>
                <textarea value={proj.description} onChange={(e) => handleChange(proj.id, 'description', e.target.value)} className={`${inputBaseClass} h-24 text-sm resize-none`} placeholder="Summarize the stack and what you accomplished..." />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
};

export const AchievementsForm: React.FC<SectionProps> = ({ data, updateData }) => {
    const handleAdd = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const val = e.currentTarget.value.trim();
            if (val) {
                updateData({ achievements: [...data.achievements, val] });
                e.currentTarget.value = '';
            }
        }
    };

    const remove = (idx: number) => {
        const updated = [...data.achievements];
        updated.splice(idx, 1);
        updateData({ achievements: updated });
    };

    return (
        <div className="space-y-4">
            <h2 className="text-xl font-bold dark:text-white">Achievements</h2>
            <input 
                type="text" 
                placeholder="Type achievement and press Enter" 
                onKeyDown={handleAdd}
                className={inputBaseClass.replace('p-2', 'p-3')}
            />
            <ul className="space-y-2">
                {data.achievements.map((item, i) => (
                    <li key={i} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-800/50 border border-gray-300 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-gray-300 font-medium">
                        • {item}
                        <button onClick={() => remove(i)} className="text-red-500 px-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">✕</button>
                    </li>
                ))}
            </ul>
        </div>
    );
};

export const SkillsForm: React.FC<SectionProps & { onSuggest: () => void, loading: boolean }> = ({ data, updateData, onSuggest, loading }) => {
    const handleAddSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            const val = e.currentTarget.value.trim();
            if (val && !data.skills.includes(val)) {
                updateData({ skills: [...data.skills, val] });
                e.currentTarget.value = '';
            }
        }
    };

    const removeSkill = (skill: string) => {
        updateData({ skills: data.skills.filter(s => s !== skill) });
    };

    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold dark:text-white">Skills</h2>
                <button 
                  onClick={onSuggest} 
                  disabled={loading || !data.personalInfo.jobTitle}
                  className="text-xs font-bold px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition shadow-sm"
                >
                    {loading ? 'Thinking...' : '✨ Suggest AI Skills'}
                </button>
            </div>
            <input 
                type="text" 
                placeholder="Type skill and press Enter" 
                onKeyDown={handleAddSkill}
                className={inputBaseClass.replace('p-2', 'p-3')}
            />
            <div className="flex flex-wrap gap-2">
                {data.skills.map(skill => (
                    <span key={skill} className="px-3 py-1.5 bg-blue-50 text-blue-900 dark:bg-blue-900/40 dark:text-blue-300 rounded-full text-xs font-bold flex items-center gap-2 border border-blue-300 dark:border-blue-800 shadow-sm">
                        {skill}
                        <button onClick={() => removeSkill(skill)} className="hover:text-red-500 font-bold">✕</button>
                    </span>
                ))}
            </div>
        </div>
    );
};
