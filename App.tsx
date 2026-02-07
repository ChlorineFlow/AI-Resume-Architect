
import React, { useState, useEffect, useRef } from 'react';
import { ResumeData, FormStep } from './types';
import { 
  PersonalForm, 
  ExperienceForm, 
  EducationForm, 
  ProjectsForm,
  SkillsForm,
  AchievementsForm
} from './components/FormSections';
import { ResumePreview } from './components/ResumePreview';
import { generateProfessionalSummary, suggestSkills } from './services/geminiService';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';

const DEFAULT_DATA: ResumeData = {
  personalInfo: { fullName: '', email: '', phone: '', location: '', website: '', jobTitle: '' },
  summary: '',
  experiences: [],
  education: [],
  skills: [],
  projects: [],
  achievements: []
};

const App: React.FC = () => {
  const [data, setData] = useState<ResumeData>(() => {
    try {
      const saved = localStorage.getItem('resume_data_v2');
      return saved ? JSON.parse(saved) : DEFAULT_DATA;
    } catch (e) {
      return DEFAULT_DATA;
    }
  });

  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [step, setStep] = useState<FormStep>('personal');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const previewRef = useRef<HTMLDivElement>(null);

  // Sync data to localStorage on every change
  useEffect(() => {
    localStorage.setItem('resume_data_v2', JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const root = window.document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDarkMode]);

  const updateData = (newData: Partial<ResumeData>) => {
    setData(prev => ({ ...prev, ...newData }));
  };

  const handleAISummary = async () => {
    setIsGenerating(true);
    const summary = await generateProfessionalSummary(data, data.summary);
    updateData({ summary });
    setIsGenerating(false);
  };

  const handleAISkills = async () => {
    if (!data.personalInfo.jobTitle) return;
    setIsGenerating(true);
    const suggestions = await suggestSkills(data.personalInfo.jobTitle);
    updateData({ skills: [...new Set([...data.skills, ...suggestions])] });
    setIsGenerating(false);
  };

  const downloadPDF = async () => {
    const sourceElement = previewRef.current;
    if (!sourceElement || isExporting) return;

    setIsExporting(true);

    try {
      const clone = sourceElement.cloneNode(true) as HTMLDivElement;
      clone.style.transform = 'none';
      clone.style.position = 'fixed';
      clone.style.top = '-9999px';
      clone.style.left = '-9999px';
      clone.style.width = '794px'; 
      clone.style.height = 'auto';
      clone.style.minHeight = 'auto';
      document.body.appendChild(clone);

      await new Promise(resolve => setTimeout(resolve, 300));

      const canvas = await html2canvas(clone, { 
        scale: 3, 
        useCORS: true,
        backgroundColor: '#ffffff',
        logging: false,
        windowWidth: 794,
        allowTaint: true
      });
      
      document.body.removeChild(clone);

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = pdfWidth;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pdfHeight;

      while (heightLeft > 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
        heightLeft -= pdfHeight;
      }

      const fileName = data.personalInfo.fullName.replace(/\s+/g, '_') || 'Resume';
      pdf.save(`${fileName}_Architect.pdf`);
    } catch (err) {
      console.error("PDF generation failed:", err);
      alert("PDF Export failed. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const steps: FormStep[] = ['personal', 'summary', 'experience', 'education', 'projects', 'skills', 'achievements'];

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="w-full lg:w-5/12 xl:w-4/12 p-4 lg:p-8 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-screen overflow-y-auto no-print shadow-xl z-10 relative transition-colors duration-300">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span className="bg-blue-600 text-white px-2 py-0.5 rounded">AI</span> Architect
            </h1>
            <p className="text-[11px] font-bold text-gray-500 uppercase tracking-widest mt-1">Professional Resume Builder</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:scale-110 transition-all active:scale-95 shadow-sm border border-transparent dark:border-gray-700"
            >
              {isDarkMode ? '☀️' : '🌙'}
            </button>
          </div>
        </header>

        <div className="flex flex-wrap gap-1.5 mb-8 border-b dark:border-gray-800 pb-4">
          {steps.map(s => (
            <button
              key={s}
              onClick={() => setStep(s)}
              className={`px-3 py-1.5 rounded-lg text-[10px] font-black tracking-tighter transition-all uppercase ${
                step === s 
                  ? 'bg-blue-600 text-white shadow-lg' 
                  : 'text-gray-700 dark:text-gray-400 font-bold hover:bg-gray-100 dark:hover:bg-gray-800'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="mb-20 min-h-[400px]">
          {step === 'personal' && <PersonalForm data={data} updateData={updateData} />}
          
          {step === 'summary' && (
            <div className="space-y-4 animate-fadeIn">
              <div className="flex justify-between items-center">
                <div className="flex flex-col">
                    <h2 className="text-xl font-bold dark:text-white">Summary</h2>
                    <p className="text-[10px] text-gray-500 font-bold uppercase mt-0.5 tracking-tighter">Add keywords below then click generate</p>
                </div>
                <button 
                  onClick={handleAISummary}
                  disabled={isGenerating}
                  className="text-xs font-bold px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 disabled:opacity-50 flex items-center gap-2 shadow-lg transition"
                >
                  {isGenerating ? 'Generating...' : '✨ AI Generator'}
                </button>
              </div>
              <textarea 
                value={data.summary}
                onChange={(e) => updateData({ summary: e.target.value })}
                className="w-full h-64 p-4 border border-gray-400 dark:border-gray-700 rounded-2xl bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:bg-white dark:focus:bg-gray-700 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all duration-300 text-sm leading-relaxed"
                placeholder="Type keywords here like 'Full-stack expert', 'Cloud native'..."
              />
            </div>
          )}

          {step === 'experience' && <ExperienceForm data={data} updateData={updateData} />}
          {step === 'education' && <EducationForm data={data} updateData={updateData} />}
          {step === 'projects' && <ProjectsForm data={data} updateData={updateData} />}
          {step === 'skills' && <SkillsForm data={data} updateData={updateData} onSuggest={handleAISkills} loading={isGenerating} />}
          {step === 'achievements' && <AchievementsForm data={data} updateData={updateData} />}
        </div>

        <div className="sticky bottom-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md py-4 border-t dark:border-gray-800 flex justify-between gap-4 mt-8 z-20">
          <button 
            onClick={downloadPDF}
            disabled={isExporting}
            className="flex-1 px-6 py-3 bg-blue-600 text-white font-black rounded-xl hover:bg-blue-700 disabled:bg-gray-400 transition shadow-2xl active:scale-[0.98] uppercase text-xs tracking-widest"
          >
            {isExporting ? 'Processing PDF...' : 'Export to PDF'}
          </button>
        </div>
      </div>

      <div className="w-full lg:w-7/12 xl:w-8/12 p-4 lg:p-12 bg-gray-200 dark:bg-black/60 flex justify-center items-start overflow-y-auto min-h-screen transition-colors duration-300">
        <div className="transform origin-top scale-[0.55] sm:scale-[0.7] md:scale-[0.85] lg:scale-[0.8] xl:scale-[0.95] transition-all duration-500 shadow-2xl">
          <ResumePreview ref={previewRef} data={data} />
        </div>
      </div>
    </div>
  );
};

export default App;
