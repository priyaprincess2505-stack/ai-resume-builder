/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ResumeData, ATSReview } from "./types";
import { SAMPLE_RESUME_DATA } from "./data";
import ResumeForm from "./components/ResumeForm";
import ResumePreview from "./components/ResumePreview";
import ATSReviewPanel from "./components/ATSReviewPanel";
import { Sparkles, FileText, CheckCircle2, RotateCcw, AlertCircle } from "lucide-react";

export default function App() {
  const [resumeData, setResumeData] = useState<ResumeData>(() => {
    // Attempt local storage load
    const saved = localStorage.getItem("ats_resume_data");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return SAMPLE_RESUME_DATA;
      }
    }
    return SAMPLE_RESUME_DATA;
  });

  const [review, setReview] = useState<ATSReview | null>(() => {
    const saved = localStorage.getItem("ats_resume_review");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        return null;
      }
    }
    return null;
  });

  const [activeTab, setActiveTab] = useState<"preview" | "review">("preview");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sync data to localStorage
  useEffect(() => {
    localStorage.setItem("ats_resume_data", JSON.stringify(resumeData));
  }, [resumeData]);

  useEffect(() => {
    if (review) {
      localStorage.setItem("ats_resume_review", JSON.stringify(review));
    } else {
      localStorage.removeItem("ats_resume_review");
    }
  }, [review]);

  // Execute ATS Analysis & Recruiter Grade
  const handleAnalyzeResume = async () => {
    setIsAnalyzing(true);
    setErrorMessage(null);
    // Switch to review tab immediately to show loading spinner
    setActiveTab("review");

    try {
      const response = await fetch("/api/analyze-resume", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeData })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Failed to analyze resume details.");
      }

      const reviewResult = await response.json();
      setReview(reviewResult);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "An error occurred while connecting to the Recruiter AI server.");
      // Toggle back to preview if failed
      setActiveTab("preview");
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Reset to original high-quality template details
  const handleResetToSample = () => {
    if (window.confirm("Are you sure you want to restore the sample computer science fresher data? This will overwrite your current progress.")) {
      setResumeData(SAMPLE_RESUME_DATA);
      setReview(null);
      setErrorMessage(null);
      setActiveTab("preview");
    }
  };

  // Clear current resume details to write a fresh one
  const handleClearResume = () => {
    if (window.confirm("Are you sure you want to clear all fields? This will empty the builder.")) {
      setResumeData({
        contactInfo: { name: "", phone: "", email: "", linkedin: "", github: "", location: "" },
        careerObjective: "",
        education: { college: "", degree: "", cgpa: "", yearOfPassing: "" },
        technicalSkills: { languages: "", frameworks: "", databases: "", tools: "" },
        projects: [
          { id: "proj-empty-1", title: "Project Name", techStack: "Technologies Used", description: "Bullet 1\nBullet 2" }
        ],
        internship: { company: "", role: "", duration: "", description: "" },
        certifications: [],
        achievements: "",
        softSkills: "",
        languages: "",
        hobbies: "",
        targetRole: "Software Engineer"
      });
      setReview(null);
      setErrorMessage(null);
      setActiveTab("preview");
    }
  };

  return (
    <div className="min-h-screen bg-[#f8f9fa] text-slate-900 flex flex-col font-sans" id="app-root">
      
      {/* Top Main Navigation Header */}
      <header className="bg-white border-b border-slate-200 py-4 px-6 flex items-center justify-between shrink-0" id="main-header">
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-white p-2 rounded-lg" id="app-brand-icon">
            <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          </div>
          <div>
            <h1 className="text-lg font-serif font-bold text-slate-900 tracking-tight leading-tight">ATS Resume Builder & Auditor</h1>
            <p className="text-xs text-slate-500 font-mono uppercase tracking-wider">Recruiter-optimized fresher resume designer</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-reset-to-sample"
            onClick={handleResetToSample}
            className="text-xs text-slate-700 hover:text-slate-900 font-medium px-2.5 py-1.5 rounded-md border border-slate-200 hover:bg-slate-50 transition-colors flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Sample</span>
          </button>
          <button
            type="button"
            id="btn-clear-resume"
            onClick={handleClearResume}
            className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 font-medium px-2.5 py-1.5 rounded-md transition-colors"
          >
            Clear Fields
          </button>
        </div>
      </header>

      {/* Main Workspace Frame */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 min-h-0" id="main-content">
        
        {/* Error Banner if API connection fails */}
        {errorMessage && (
          <div className="lg:col-span-12 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3 text-red-800 animate-fade-in" id="error-banner">
            <AlertCircle className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />
            <div className="text-xs leading-relaxed">
              <strong className="block font-bold mb-0.5">ATS Server Connection Issue</strong>
              {errorMessage}
              <p className="mt-1 text-[11px] text-red-600 font-medium">
                {"Tip: Ensure you have added your Gemini API Key in the Settings > Secrets panel in the top-right of AI Studio."}
              </p>
            </div>
          </div>
        )}

        {/* LEFT COLUMN: Input Form Controls (6 Grid Columns) */}
        <section className="lg:col-span-6 flex flex-col min-h-0" id="left-workspace">
          <ResumeForm
            resumeData={resumeData}
            setResumeData={setResumeData}
            onAnalyze={handleAnalyzeResume}
            isAnalyzing={isAnalyzing}
          />
        </section>

        {/* RIGHT COLUMN: Output Preview & ATS Score Dash (6 Grid Columns) */}
        <section className="lg:col-span-6 flex flex-col min-h-0" id="right-workspace">
          
          {/* Output Toggling Tabs */}
          <div className="flex bg-slate-200/60 p-1 rounded-lg mb-4 shrink-0" id="output-toggle-tabs">
            <button
              type="button"
              id="tab-preview"
              onClick={() => setActiveTab("preview")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-all ${
                activeTab === "preview"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-950 hover:bg-white/40"
              }`}
            >
              <FileText className="w-4 h-4" />
              ATS Resume Preview
            </button>
            <button
              type="button"
              id="tab-review"
              onClick={() => setActiveTab("review")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-md text-xs font-semibold transition-all relative ${
                activeTab === "review"
                  ? "bg-white text-slate-900 shadow-sm"
                  : "text-slate-600 hover:text-slate-950 hover:bg-white/40"
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              Recruiter ATS Audit
              {review && (
                <span className="absolute right-3 bg-slate-900 text-white font-extrabold text-[10px] px-1.5 py-0.5 rounded-full" id="score-badge-indicator">
                  {review.score}
                </span>
              )}
            </button>
          </div>

          {/* Render Tab Contents */}
          <div className="flex-1 min-h-0" id="active-tab-content">
            {activeTab === "preview" ? (
              <ResumePreview resumeData={resumeData} />
            ) : (
              <ATSReviewPanel
                review={review}
                isAnalyzing={isAnalyzing}
                onAnalyze={handleAnalyzeResume}
                targetRole={resumeData.targetRole}
              />
            )}
          </div>

        </section>

      </main>

    </div>
  );
}
