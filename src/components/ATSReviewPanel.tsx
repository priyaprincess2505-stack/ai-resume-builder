/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ATSReview } from "../types";
import { Sparkles, CheckCircle2, AlertTriangle, Lightbulb, GraduationCap, Code, ArrowRight } from "lucide-react";

interface ATSReviewPanelProps {
  review: ATSReview | null;
  isAnalyzing: boolean;
  onAnalyze: () => void;
  targetRole: string;
}

export default function ATSReviewPanel({ review, isAnalyzing, onAnalyze, targetRole }: ATSReviewPanelProps) {
  
  if (isAnalyzing) {
    return (
      <div className="bg-[#1a1c23] rounded-xl border border-slate-800 shadow-xl p-8 flex flex-col items-center justify-center h-full min-h-[400px]" id="review-loading-panel">
        <div className="relative flex items-center justify-center mb-6">
          <div className="animate-ping absolute inline-flex h-12 w-12 rounded-full bg-emerald-500/20 opacity-75"></div>
          <div className="relative animate-spin rounded-full h-16 w-16 border-4 border-slate-800 border-t-emerald-500"></div>
          <Sparkles className="absolute w-6 h-6 text-emerald-400 animate-pulse" />
        </div>
        <h3 className="text-base font-serif font-bold text-slate-100 mb-2 uppercase tracking-wide">Auditing Resume Match...</h3>
        <p className="text-xs text-slate-400 text-center max-w-sm leading-relaxed">
          The Recruiter AI agent is inspecting formatting syntax, measuring action-verb density, compiling missing role-specific keywords, and preparing 5 customized ATS improvements for <strong className="text-white">{targetRole}</strong> freshers.
        </p>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="bg-[#1a1c23] rounded-xl border border-slate-800 shadow-xl p-8 flex flex-col items-center justify-center text-center h-full min-h-[400px]" id="review-empty-panel">
        <div className="w-12 h-12 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center mb-4">
          <Sparkles className="w-6 h-6 text-emerald-400" />
        </div>
        <h3 className="text-sm font-serif font-bold text-slate-100 mb-1 uppercase tracking-wider">ATS Evaluation Desk</h3>
        <p className="text-xs text-slate-400 max-w-md leading-relaxed mb-6">
          Get real-time feedback on how Applicant Tracking Systems (ATS) score your resume. Receive 5 actionable improvements, missing recruiter keywords, and vocabulary enhancements.
        </p>
        <button
          type="button"
          id="btn-trigger-review"
          onClick={onAnalyze}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-mono uppercase tracking-widest text-xs py-3 px-6 rounded transition-all shadow-md flex items-center gap-2"
        >
          <Sparkles className="w-3.5 h-3.5 text-white animate-pulse" />
          Run ATS Analysis
        </button>
      </div>
    );
  }

  // Determine score color classes
  const getScoreColor = (score: number) => {
    if (score >= 85) return { text: "text-emerald-400", border: "border-emerald-500/20", bg: "bg-[#222530]" };
    if (score >= 70) return { text: "text-amber-400", border: "border-amber-500/20", bg: "bg-[#222530]" };
    return { text: "text-rose-400", border: "border-rose-500/20", bg: "bg-[#222530]" };
  };

  const scoreTheme = getScoreColor(review.score);

  return (
    <div className="bg-[#1a1c23] text-white rounded-xl border border-slate-800 shadow-xl flex flex-col h-full max-h-[85vh] overflow-hidden animate-fade-in" id="review-dashboard-panel">
      {/* Scrollable Dashboard Container */}
      <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-none" id="review-content-scroll">
        
        {/* SCORE GAUGE & OVERVIEW CARD */}
        <div className={`p-5 rounded-lg border ${scoreTheme.border} ${scoreTheme.bg} flex flex-col sm:flex-row items-center gap-5`} id="review-score-card">
          {/* Circular SVG Gauge */}
          <div className="relative w-20 h-20 shrink-0 flex items-center justify-center" id="score-gauge-wrapper">
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="40"
                cy="40"
                r="34"
                className="stroke-slate-800"
                strokeWidth="6"
                fill="transparent"
              />
              <circle
                cx="40"
                cy="40"
                r="34"
                className={review.score >= 85 ? "stroke-emerald-500" : review.score >= 70 ? "stroke-amber-500" : "stroke-rose-500"}
                strokeWidth="6"
                fill="transparent"
                strokeDasharray={213.6}
                strokeDashoffset={213.6 - (213.6 * review.score) / 100}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute text-center">
              <span className="text-xl font-mono font-bold text-white block leading-none">{review.score}</span>
              <span className="text-[8px] text-slate-400 uppercase font-bold tracking-wider">Score</span>
            </div>
          </div>

          <div className="space-y-1 text-center sm:text-left">
            <h4 className="text-sm font-serif font-bold text-white uppercase tracking-wider">
              {review.score >= 85 ? "Excellent ATS Match!" : review.score >= 70 ? "Good Structural Baseline" : "Needs Optimization"}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              Your resume exhibits an ATS suitability score of <strong className={scoreTheme.text}>{review.score}/100</strong> for <strong className="text-white">{targetRole}</strong> freshers. Incorporate missing keywords and recommendations to maximize parser matching.
            </p>
          </div>
        </div>

        {/* 5 ATS-FRIENDLY IMPROVEMENTS */}
        <div className="space-y-3" id="review-improvements-section">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
            <AlertTriangle className="w-4 h-4 text-emerald-400" />
            Resume Improvements
          </h4>
          <div className="space-y-2" id="improvements-list">
            {review.improvements.slice(0, 5).map((improvement, index) => {
              // First few bullets get green tick, others warn or standard check
              const isInfo = improvement.toLowerCase().includes("quantify") || improvement.toLowerCase().includes("result") || index === 2;
              return (
                <div 
                  key={index} 
                  id={`improvement-item-${index}`}
                  className="flex items-start gap-3 p-3 bg-[#222530] border border-slate-800/80 rounded hover:border-slate-700 transition-all shadow-sm"
                >
                  <span className={`text-xs font-bold shrink-0 mt-0.5 ${isInfo ? "text-amber-400" : "text-emerald-400"}`}>
                    {isInfo ? "!" : "✓"}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">{improvement}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* MISSING SKILLS & KEYWORDS */}
        <div className="space-y-3" id="review-keywords-section">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
            <Code className="w-4 h-4 text-emerald-400" />
            Missing High-Value Skills ({targetRole})
          </h4>
          <p className="text-xs text-slate-400">
            Hiring systems lookup these exact industry terms. Incorporate these into your Technical Skills or project lists to improve matching weight.
          </p>
          <div className="flex flex-wrap gap-2" id="missing-skills-badges">
            {review.missingSkills.map((skill, index) => (
              <span 
                key={index}
                id={`missing-skill-${index}`}
                className="px-2.5 py-1 bg-[#222530] border border-slate-800 text-[10px] text-slate-300 rounded font-mono hover:border-slate-700 transition-colors"
              >
                + {skill}
              </span>
            ))}
          </div>
        </div>

        {/* PROJECT & INTERNSHIP BULLET IMPROVEMENTS */}
        {review.projectSuggestions && review.projectSuggestions.length > 0 && (
          <div className="space-y-3" id="review-suggestions-section">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <Lightbulb className="w-4 h-4 text-emerald-400" />
              Recruiter Phrasing Enhancements
            </h4>
            <div className="space-y-3" id="project-suggestions-list">
              {review.projectSuggestions.map((sug, index) => (
                <div key={index} className="p-3.5 border border-slate-800 bg-[#222530]/50 rounded space-y-2.5" id={`project-sug-${index}`}>
                  <div className="text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                    Project Wording Optimization
                  </div>
                  <div className="text-xs text-slate-400 line-through pl-3 border-l border-slate-800 italic">
                    "{sug.original}"
                  </div>
                  <div className="flex items-center gap-1 py-0.5">
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">Suggested ATS Bullet</span>
                  </div>
                  <div className="text-xs text-slate-200 bg-[#1a1c23] border border-slate-800 p-2.5 rounded shadow-sm leading-relaxed">
                    {sug.suggested}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* HIGH IMPACT OBJECTIVES */}
        {review.objectiveSuggestions && review.objectiveSuggestions.length > 0 && (
          <div className="space-y-3" id="review-objectives-section">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1.5 border-b border-slate-800 pb-1.5">
              <GraduationCap className="w-4 h-4 text-emerald-400" />
              Recruiter-Approved Objective Presets
            </h4>
            <div className="space-y-2" id="objective-suggestions-list">
              {review.objectiveSuggestions.slice(0, 3).map((obj, index) => (
                <div 
                  key={index} 
                  id={`objective-sug-${index}`}
                  className="p-3 border border-slate-800 rounded bg-[#222530] hover:border-slate-700 transition-all shadow-sm space-y-1.5"
                >
                  <span className="inline-block text-[9px] font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/30 px-1.5 py-0.5 rounded uppercase tracking-wider">
                    Objective Option #{index + 1}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed font-medium">{obj}</p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* FOOTER */}
      <div className="p-4 bg-[#13141a] border-t border-slate-850 text-center text-[10px] text-slate-400 shrink-0 flex items-center justify-center gap-1" id="review-footer">
        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        Graded automatically on editing fields. Tap Analyze to refresh anytime.
      </div>
    </div>
  );
}
