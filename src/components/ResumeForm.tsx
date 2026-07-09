/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { ResumeData, Project, Certification } from "../types";
import { 
  User, Mail, Phone, MapPin, Linkedin, Github, 
  GraduationCap, Code, Briefcase, Award, Sparkles, Plus, Trash2, Globe, Heart, Check, BookOpen
} from "lucide-react";

interface ResumeFormProps {
  resumeData: ResumeData;
  setResumeData: React.Dispatch<React.SetStateAction<ResumeData>>;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

export default function ResumeForm({ resumeData, setResumeData, onAnalyze, isAnalyzing }: ResumeFormProps) {
  const [activeSection, setActiveSection] = useState<string>("contact");
  
  // AI Polish state
  const [polishingTarget, setPolishingTarget] = useState<{ type: 'project' | 'internship', index?: number } | null>(null);
  const [polishText, setPolishText] = useState("");
  const [polishAlternatives, setPolishAlternatives] = useState<string[]>([]);
  const [isPolishing, setIsPolishing] = useState(false);
  const [polishError, setPolishError] = useState("");

  const updateContact = (field: keyof typeof resumeData.contactInfo, value: string) => {
    setResumeData(prev => ({
      ...prev,
      contactInfo: {
        ...prev.contactInfo,
        [field]: value
      }
    }));
  };

  const updateEducation = (field: keyof typeof resumeData.education, value: string) => {
    setResumeData(prev => ({
      ...prev,
      education: {
        ...prev.education,
        [field]: value
      }
    }));
  };

  const updateSkills = (field: keyof typeof resumeData.technicalSkills, value: string) => {
    setResumeData(prev => ({
      ...prev,
      technicalSkills: {
        ...prev.technicalSkills,
        [field]: value
      }
    }));
  };

  // Projects list handlers
  const handleProjectChange = (id: string, field: keyof Project, value: string) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.map(p => p.id === id ? { ...p, [field]: value } : p)
    }));
  };

  const addProject = () => {
    const newProj: Project = {
      id: `proj-${Date.now()}`,
      title: "New Project",
      techStack: "React, Python, SQL",
      description: "Spearheaded the development of...\nEngineered custom APIs to optimize..."
    };
    setResumeData(prev => ({
      ...prev,
      projects: [...prev.projects, newProj]
    }));
  };

  const deleteProject = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      projects: prev.projects.filter(p => p.id !== id)
    }));
  };

  // Internship handlers
  const handleInternshipChange = (field: keyof typeof resumeData.internship, value: string) => {
    setResumeData(prev => ({
      ...prev,
      internship: {
        ...prev.internship,
        [field]: value
      }
    }));
  };

  // Certifications handlers
  const handleCertificationChange = (id: string, field: keyof Certification, value: string) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications.map(c => c.id === id ? { ...c, [field]: value } : c)
    }));
  };

  const addCertification = () => {
    const newCert: Certification = {
      id: `cert-${Date.now()}`,
      name: "New Certification",
      issuer: "AWS / Google / Oracle",
      year: "2025"
    };
    setResumeData(prev => ({
      ...prev,
      certifications: [...prev.certifications, newCert]
    }));
  };

  const deleteCertification = (id: string) => {
    setResumeData(prev => ({
      ...prev,
      certifications: prev.certifications.filter(c => c.id !== id)
    }));
  };

  // Triggering the AI Polishing route
  const handleAIPolishClick = async (type: 'project' | 'internship', textToPolish: string, index?: number) => {
    setPolishingTarget({ type, index });
    setPolishText(textToPolish);
    setPolishAlternatives([]);
    setIsPolishing(true);
    setPolishError("");

    try {
      const response = await fetch("/api/polish-text", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: textToPolish,
          context: type === 'project' ? 'Project accomplishments/bullet points' : 'Internship software engineering responsibilities',
          role: resumeData.targetRole
        })
      });

      if (!response.ok) {
        throw new Error("Failed to contact the optimization server.");
      }

      const data = await response.json();
      if (data.alternatives && data.alternatives.length > 0) {
        setPolishAlternatives(data.alternatives);
      } else {
        throw new Error("No alternatives returned.");
      }
    } catch (err: any) {
      setPolishError(err.message || "An error occurred during AI polish.");
    } finally {
      setIsPolishing(false);
    }
  };

  const applyPolishAlternative = (alternative: string) => {
    if (!polishingTarget) return;

    if (polishingTarget.type === 'project' && polishingTarget.index !== undefined) {
      const projId = resumeData.projects[polishingTarget.index].id;
      // We can either append or replace. Let's replace the whole text, or let's support replace.
      // Usually, it's easier to replace or let them edit. Let's replace it.
      handleProjectChange(projId, 'description', alternative);
    } else if (polishingTarget.type === 'internship') {
      handleInternshipChange('description', alternative);
    }
    setPolishingTarget(null);
  };

  const generateAIObjective = async () => {
    setIsPolishing(true);
    setPolishError("");
    try {
      const response = await fetch("/api/generate-objective", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: resumeData.targetRole,
          skills: resumeData.technicalSkills.languages + ", " + resumeData.technicalSkills.frameworks
        })
      });

      if (!response.ok) {
        throw new Error("Failed to connect to AI server.");
      }

      const data = await response.json();
      if (data.objectives && data.objectives.length > 0) {
        setPolishAlternatives(data.objectives);
        setPolishingTarget({ type: 'internship', index: -99 }); // Token to identify Objective
      }
    } catch (err: any) {
      setPolishError(err.message || "Objective generation failed.");
    } finally {
      setIsPolishing(false);
    }
  };

  const sections = [
    { id: "contact", label: "1. Contact & Role", icon: User },
    { id: "objective", label: "2. Career Objective", icon: Sparkles },
    { id: "education", label: "3. Education", icon: GraduationCap },
    { id: "skills", label: "4. Technical Skills", icon: Code },
    { id: "projects", label: "5. Projects", icon: BookOpen },
    { id: "internship", label: "6. Internship", icon: Briefcase },
    { id: "certifications", label: "7. Certifications", icon: Award },
    { id: "extracurricular", label: "8. Achievements & Misc", icon: Globe }
  ];

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col h-full max-h-[85vh] overflow-hidden" id="resume-form-container">
      {/* Target Role Selector Header */}
      <div className="p-4 border-b border-slate-200 bg-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shrink-0" id="form-header">
        <div>
          <h2 className="text-base font-serif font-bold text-slate-900 tracking-tight flex items-center gap-2">
            <User className="w-4 h-4 text-emerald-600" />
            Resume Builder
          </h2>
          <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider mt-0.5">Fill in your actual details below</p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label className="text-[10px] font-bold text-slate-600 uppercase tracking-wider whitespace-nowrap" htmlFor="target-role-selector">Target Role:</label>
          <select 
            id="target-role-selector"
            value={resumeData.targetRole}
            onChange={(e) => setResumeData(prev => ({ ...prev, targetRole: e.target.value as any }))}
            className="text-xs font-semibold bg-white border border-slate-300 rounded px-2.5 py-1.5 text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-600 focus:border-emerald-600 cursor-pointer w-full"
          >
            <option value="Software Engineer">Software Engineer</option>
            <option value="Python Developer">Python Developer</option>
            <option value="Java Developer">Java Developer</option>
            <option value="Full Stack Developer">Full Stack Developer</option>
          </select>
        </div>
      </div>

      {/* Tabs list for Section Categories */}
      <div className="flex border-b border-slate-200 overflow-x-auto scrollbar-none bg-white text-xs px-2 shrink-0" id="section-tabs">
        {sections.map((sec) => {
          const Icon = sec.icon;
          const isActive = activeSection === sec.id;
          return (
            <button
              key={sec.id}
              id={`tab-${sec.id}`}
              onClick={() => {
                setActiveSection(sec.id);
                setPolishingTarget(null); // Clear active polish overlay
              }}
              className={`flex items-center gap-1.5 py-3 px-3 border-b-2 font-medium whitespace-nowrap transition-all ${
                isActive 
                  ? "border-slate-900 text-slate-900 bg-slate-50/50" 
                  : "border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-200"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {sec.label.substring(3)}
            </button>
          );
        })}
      </div>

      {/* Main Form Fields scrollable container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-5" id="form-fields-container">
        
        {/* CONTACT SECTION */}
        {activeSection === "contact" && (
          <div className="space-y-4 animate-fade-in" id="sec-contact">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <User className="w-4 h-4 text-slate-500" />
              1. Full Name & Contact Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-full-name">Full Name</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-full-name"
                    value={resumeData.contactInfo.name}
                    onChange={(e) => updateContact("name", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. Priya Sharma"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-phone">Phone Number</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-phone"
                    value={resumeData.contactInfo.phone}
                    onChange={(e) => updateContact("phone", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. +91 98765 43210"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-email">Email Address</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Mail className="w-4 h-4" />
                  </span>
                  <input
                    type="email"
                    id="input-email"
                    value={resumeData.contactInfo.email}
                    onChange={(e) => updateContact("email", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. priya@gmail.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-location">Location</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-location"
                    value={resumeData.contactInfo.location}
                    onChange={(e) => updateContact("location", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. Bengaluru, India"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-linkedin">LinkedIn Profile URL</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Linkedin className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-linkedin"
                    value={resumeData.contactInfo.linkedin}
                    onChange={(e) => updateContact("linkedin", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. linkedin.com/in/username"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-github">GitHub Profile URL</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Github className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    id="input-github"
                    value={resumeData.contactInfo.github}
                    onChange={(e) => updateContact("github", e.target.value)}
                    className="w-full text-sm pl-9 pr-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                    placeholder="E.g. github.com/username"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CAREER OBJECTIVE SECTION */}
        {activeSection === "objective" && (
          <div className="space-y-4 animate-fade-in" id="sec-objective">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                2. Career Objective (Fresher Optimized)
              </h3>
              <button
                type="button"
                id="btn-ai-objective"
                onClick={generateAIObjective}
                className="text-xs bg-slate-900 hover:bg-slate-800 text-white font-medium px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-all"
              >
                <Sparkles className="w-3 h-3" />
                AI Generate
              </button>
            </div>
            
            <p className="text-xs text-slate-500">
              A robust fresher objective hooks the recruiter. We focus on matching technical tags like Python, Java, or Full Stack with action-oriented commitment.
            </p>

            <div>
              <textarea
                id="textarea-career-objective"
                value={resumeData.careerObjective}
                onChange={(e) => setResumeData(prev => ({ ...prev, careerObjective: e.target.value }))}
                rows={5}
                className="w-full text-sm p-3 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900 font-sans leading-relaxed"
                placeholder="E.g. Passionate and detail-oriented graduate looking to utilize core python development techniques and spring frameworks..."
              />
            </div>
          </div>
        )}

        {/* EDUCATION SECTION */}
        {activeSection === "education" && (
          <div className="space-y-4 animate-fade-in" id="sec-education">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <GraduationCap className="w-4 h-4 text-slate-500" />
              3. Higher Education Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-college">University / College Name</label>
                <input
                  type="text"
                  id="input-college"
                  value={resumeData.education.college}
                  onChange={(e) => updateEducation("college", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. National Institute of Technology (NIT)"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-degree">Degree & Major specialization</label>
                <input
                  type="text"
                  id="input-degree"
                  value={resumeData.education.degree}
                  onChange={(e) => updateEducation("degree", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. Bachelor of Technology in Computer Science"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-cgpa">CGPA or percentage score</label>
                <input
                  type="text"
                  id="input-cgpa"
                  value={resumeData.education.cgpa}
                  onChange={(e) => updateEducation("cgpa", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. 8.8 CGPA / 10"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-passing-year">Year of Passing</label>
                <input
                  type="text"
                  id="input-passing-year"
                  value={resumeData.education.yearOfPassing}
                  onChange={(e) => updateEducation("yearOfPassing", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. 2026"
                />
              </div>
            </div>
          </div>
        )}

        {/* TECHNICAL SKILLS SECTION */}
        {activeSection === "skills" && (
          <div className="space-y-4 animate-fade-in" id="sec-skills">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Code className="w-4 h-4 text-slate-500" />
              4. Technical Skills
            </h3>
            <p className="text-xs text-slate-500">
              Categorizing technical skills helps ATS parsers identify matching keywords easily. Break them down into respective families.
            </p>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-skills-languages">Programming Languages</label>
                <input
                  type="text"
                  id="input-skills-languages"
                  value={resumeData.technicalSkills.languages}
                  onChange={(e) => updateSkills("languages", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. Python, Java, JavaScript, SQL"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-skills-frameworks">Frameworks & Libraries</label>
                <input
                  type="text"
                  id="input-skills-frameworks"
                  value={resumeData.technicalSkills.frameworks}
                  onChange={(e) => updateSkills("frameworks", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. Django, Spring Boot, React, Express"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-skills-databases">Databases</label>
                <input
                  type="text"
                  id="input-skills-databases"
                  value={resumeData.technicalSkills.databases}
                  onChange={(e) => updateSkills("databases", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. PostgreSQL, SQLite, MongoDB"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-skills-tools">Developer Tools & Infrastructure</label>
                <input
                  type="text"
                  id="input-skills-tools"
                  value={resumeData.technicalSkills.tools}
                  onChange={(e) => updateSkills("tools", e.target.value)}
                  className="w-full text-sm px-3 py-2 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900 focus:border-slate-900"
                  placeholder="E.g. Git, GitHub, Docker, Postman, AWS"
                />
              </div>
            </div>
          </div>
        )}

        {/* PROJECTS SECTION */}
        {activeSection === "projects" && (
          <div className="space-y-4 animate-fade-in" id="sec-projects">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-slate-500" />
                5. Projects (ATS Optimized Bullet Points)
              </h3>
              <button
                type="button"
                id="btn-add-project"
                onClick={addProject}
                className="text-xs text-slate-800 border border-slate-300 hover:bg-slate-50 font-medium px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Project
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-2">
              For each project, include the technology tools and detailed bullet accomplishments. Use the <strong className="text-slate-700">✨ AI Polish</strong> tool to immediately turn casual sentences into professional, action-driven metrics!
            </p>

            <div className="space-y-5" id="projects-list-container">
              {resumeData.projects.map((proj, idx) => (
                <div key={proj.id} className="p-4 border border-slate-200 rounded-lg relative bg-slate-50/50 space-y-3" id={`project-item-${idx}`}>
                  <button
                    type="button"
                    id={`btn-delete-project-${idx}`}
                    onClick={() => deleteProject(proj.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors p-1"
                    title="Delete project"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor={`input-proj-title-${idx}`}>Project Title</label>
                      <input
                        type="text"
                        id={`input-proj-title-${idx}`}
                        value={proj.title}
                        onChange={(e) => handleProjectChange(proj.id, "title", e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-slate-900"
                        placeholder="E.g. AgroMarket Platform"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor={`input-proj-tech-${idx}`}>Technologies Used</label>
                      <input
                        type="text"
                        id={`input-proj-tech-${idx}`}
                        value={proj.techStack}
                        onChange={(e) => handleProjectChange(proj.id, "techStack", e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-slate-900"
                        placeholder="E.g. React, Django, SQL"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-slate-600" htmlFor={`textarea-proj-desc-${idx}`}>Accomplishments & Descriptions (one per line)</label>
                      <button
                        type="button"
                        id={`btn-polish-proj-${idx}`}
                        onClick={() => handleAIPolishClick('project', proj.description, idx)}
                        className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-0.5"
                      >
                        <Sparkles className="w-3 h-3 text-indigo-500" />
                        AI Polish Text
                      </button>
                    </div>
                    <textarea
                      id={`textarea-proj-desc-${idx}`}
                      value={proj.description}
                      onChange={(e) => handleProjectChange(proj.id, "description", e.target.value)}
                      rows={3}
                      className="w-full text-xs p-2.5 border border-slate-200 rounded-md bg-white focus:ring-1 focus:ring-slate-900 font-sans leading-relaxed"
                      placeholder="Enter each bullet description on a new line..."
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INTERNSHIP SECTION */}
        {activeSection === "internship" && (
          <div className="space-y-4 animate-fade-in" id="sec-internship">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-slate-500" />
              6. Professional Internship Experience
            </h3>
            <p className="text-xs text-slate-500">
              Freshers benefit immensely from professional internships. Frame your engineering tasks as active solutions.
            </p>

            <div className="p-4 border border-slate-200 rounded-lg bg-slate-50/50 space-y-4" id="internship-form">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-intern-company">Company Name</label>
                  <input
                    type="text"
                    id="input-intern-company"
                    value={resumeData.internship.company}
                    onChange={(e) => handleInternshipChange("company", e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md focus:ring-1 focus:ring-slate-900"
                    placeholder="E.g. TechVantage Solutions"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-intern-role">Role Title</label>
                  <input
                    type="text"
                    id="input-intern-role"
                    value={resumeData.internship.role}
                    onChange={(e) => handleInternshipChange("role", e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md focus:ring-1 focus:ring-slate-900"
                    placeholder="E.g. Software Engineer Intern"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-intern-duration">Duration</label>
                  <input
                    type="text"
                    id="input-intern-duration"
                    value={resumeData.internship.duration}
                    onChange={(e) => handleInternshipChange("duration", e.target.value)}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md focus:ring-1 focus:ring-slate-900"
                    placeholder="E.g. May 2025 - July 2025"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-slate-600" htmlFor="textarea-intern-desc">Responsibilities & Contributions (one per line)</label>
                  <button
                    type="button"
                    id="btn-polish-intern"
                    onClick={() => handleAIPolishClick('internship', resumeData.internship.description)}
                    className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-0.5"
                  >
                    <Sparkles className="w-3 h-3 text-indigo-500" />
                    AI Polish Text
                  </button>
                </div>
                <textarea
                  id="textarea-intern-desc"
                  value={resumeData.internship.description}
                  onChange={(e) => handleInternshipChange("description", e.target.value)}
                  rows={4}
                  className="w-full text-xs p-2.5 border border-slate-200 bg-white rounded-md focus:ring-1 focus:ring-slate-900 font-sans leading-relaxed"
                  placeholder="Enter each task bullet on a new line..."
                />
              </div>
            </div>
          </div>
        )}

        {/* CERTIFICATIONS SECTION */}
        {activeSection === "certifications" && (
          <div className="space-y-4 animate-fade-in" id="sec-certifications">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
                <Award className="w-4 h-4 text-slate-500" />
                7. Professional Certifications
              </h3>
              <button
                type="button"
                id="btn-add-certification"
                onClick={addCertification}
                className="text-xs text-slate-800 border border-slate-300 hover:bg-slate-50 font-medium px-2.5 py-1.5 rounded-md flex items-center gap-1 transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Certification
              </button>
            </div>

            <p className="text-xs text-slate-500 mb-2">
              Professional credentials like AWS, Oracle, Google Cloud, or Cisco validate your specialty code expertise.
            </p>

            <div className="space-y-3" id="certifications-list-container">
              {resumeData.certifications.map((cert, idx) => (
                <div key={cert.id} className="grid grid-cols-1 md:grid-cols-4 gap-3 p-3 border border-slate-200 bg-slate-50/50 rounded-lg relative" id={`cert-item-${idx}`}>
                  <button
                    type="button"
                    id={`btn-delete-cert-${idx}`}
                    onClick={() => deleteCertification(cert.id)}
                    className="absolute top-3 right-3 text-slate-400 hover:text-red-500 transition-colors p-1 md:relative md:top-auto md:right-auto md:col-span-4 md:flex md:justify-end"
                    title="Delete certificate"
                  >
                    <Trash2 className="w-4 h-4 md:hidden" />
                    <span className="hidden md:flex text-xs text-red-500 items-center gap-1 hover:underline">
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </span>
                  </button>

                  <div className="md:col-span-2">
                    <label className="block text-[10px] font-medium text-slate-500 mb-0.5" htmlFor={`input-cert-name-${idx}`}>Certification Name</label>
                    <input
                      type="text"
                      id={`input-cert-name-${idx}`}
                      value={cert.name}
                      onChange={(e) => handleCertificationChange(cert.id, "name", e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                      placeholder="E.g. AWS Cloud Practitioner"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-0.5" htmlFor={`input-cert-issuer-${idx}`}>Issuing Body</label>
                    <input
                      type="text"
                      id={`input-cert-issuer-${idx}`}
                      value={cert.issuer}
                      onChange={(e) => handleCertificationChange(cert.id, "issuer", e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                      placeholder="E.g. Amazon Web Services"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-medium text-slate-500 mb-0.5" htmlFor={`input-cert-year-${idx}`}>Year</label>
                    <input
                      type="text"
                      id={`input-cert-year-${idx}`}
                      value={cert.year}
                      onChange={(e) => handleCertificationChange(cert.id, "year", e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 border border-slate-200 bg-white rounded-md"
                      placeholder="E.g. 2025"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ACHIEVEMENTS & MISC SECTION */}
        {activeSection === "extracurricular" && (
          <div className="space-y-4 animate-fade-in" id="sec-achievements-misc">
            <h3 className="text-sm font-semibold text-slate-800 flex items-center gap-2">
              <Globe className="w-4 h-4 text-slate-500" />
              8. Achievements, Soft Skills, Languages & Hobbies
            </h3>
            <p className="text-xs text-slate-500">
              Provide optional achievements, along with soft skills, languages and hobbies to complete the perfect layout.
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="textarea-achievements">Achievements & Hackathons (one per line)</label>
                <textarea
                  id="textarea-achievements"
                  value={resumeData.achievements}
                  onChange={(e) => setResumeData(prev => ({ ...prev, achievements: e.target.value }))}
                  rows={2}
                  className="w-full text-xs p-2.5 border border-slate-200 rounded-md focus:ring-1 focus:ring-slate-900"
                  placeholder="E.g. Won 1st place in Hackathon...\nSolved 300+ Leetcode questions..."
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-soft-skills">Soft Skills</label>
                  <input
                    type="text"
                    id="input-soft-skills"
                    value={resumeData.softSkills}
                    onChange={(e) => setResumeData(prev => ({ ...prev, softSkills: e.target.value }))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-md"
                    placeholder="E.g. Problem Solving, Leadership, Teamwork"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-languages">Languages</label>
                  <input
                    type="text"
                    id="input-languages"
                    value={resumeData.languages}
                    onChange={(e) => setResumeData(prev => ({ ...prev, languages: e.target.value }))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-md"
                    placeholder="E.g. English, Hindi"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1" htmlFor="input-hobbies">Hobbies</label>
                  <input
                    type="text"
                    id="input-hobbies"
                    value={resumeData.hobbies}
                    onChange={(e) => setResumeData(prev => ({ ...prev, hobbies: e.target.value }))}
                    className="w-full text-xs px-2.5 py-1.5 border border-slate-200 rounded-md"
                    placeholder="E.g. Playing Chess, Swimming, Blogs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {/* AI Optimization Overlay / Drawer */}
      {polishingTarget && (
        <div className="bg-slate-900 text-white p-5 border-t border-slate-800 animate-slide-up shrink-0 z-10" id="ai-polish-modal">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <h4 className="text-sm font-semibold">
                {polishingTarget.index === -99 
                  ? "AI generated objectives" 
                  : `AI suggestions for: ${polishingTarget.type === 'project' ? 'Project' : 'Internship'}`}
              </h4>
            </div>
            <button 
              type="button" 
              id="btn-close-ai-modal"
              onClick={() => setPolishingTarget(null)}
              className="text-slate-400 hover:text-white text-xs font-medium transition-colors border border-slate-700 rounded px-2 py-0.5"
            >
              Cancel
            </button>
          </div>

          <p className="text-[11px] text-slate-400 mb-3 italic">
            Original: "{polishText.substring(0, 100)}{polishText.length > 100 ? '...' : ''}"
          </p>

          {isPolishing ? (
            <div className="flex flex-col items-center justify-center py-6 gap-2" id="ai-loading-indicator">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-t-transparent border-white"></div>
              <p className="text-xs text-slate-300">Recruiter Agent is optimizing phrasing...</p>
            </div>
          ) : polishError ? (
            <div className="text-xs text-red-400 bg-red-950/40 p-3 rounded-md border border-red-900/50" id="ai-error-indicator">
              {polishError}
            </div>
          ) : (
            <div className="space-y-2.5 max-h-[160px] overflow-y-auto pr-1" id="ai-suggestions-list">
              {polishAlternatives.map((alt, aIdx) => (
                <div 
                  key={aIdx} 
                  id={`ai-suggestion-item-${aIdx}`}
                  onClick={() => applyPolishAlternative(alt)}
                  className="p-2.5 bg-slate-850 hover:bg-slate-800 border border-slate-800 hover:border-indigo-500 rounded-md cursor-pointer transition-all text-xs text-slate-200 leading-relaxed group relative flex items-start gap-2"
                >
                  <div className="bg-indigo-950 text-indigo-300 border border-indigo-900 p-0.5 rounded text-[10px] shrink-0 font-medium">#{aIdx + 1}</div>
                  <div className="flex-1">{alt}</div>
                  <div className="opacity-0 group-hover:opacity-100 absolute right-2 top-2 bg-indigo-600 text-white rounded p-1 transition-opacity">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Primary Action Footer */}
      <div className="p-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between shrink-0" id="form-footer">
        <button
          type="button"
          id="btn-trigger-ats-analysis"
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className={`w-full bg-slate-900 hover:bg-slate-800 text-white font-medium py-2.5 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-sm ${
            isAnalyzing ? "opacity-75 cursor-not-allowed" : "cursor-pointer"
          }`}
        >
          {isAnalyzing ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-t-transparent border-white"></div>
              Analyzing Resume Against ATS Filters...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              Analyze & Grade ATS Score
            </>
          )}
        </button>
      </div>
    </div>
  );
}
