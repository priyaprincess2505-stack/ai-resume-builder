/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState } from "react";
import { ResumeData } from "../types";
import { Copy, Check, FileText, Download } from "lucide-react";

interface ResumePreviewProps {
  resumeData: ResumeData;
}

export default function ResumePreview({ resumeData }: ResumePreviewProps) {
  const [copiedHTML, setCopiedHTML] = useState(false);
  const [copiedText, setCopiedText] = useState(false);
  const sheetRef = useRef<HTMLDivElement>(null);

  // Parse multiline string into individual lines for bullets
  const getBullets = (text: string) => {
    if (!text) return [];
    return text
      .split("\n")
      .map(line => line.trim())
      .filter(line => line.length > 0);
  };

  // 1. Copy as Rich HTML (preserves headings, bold text, bullets when pasting into Word)
  const handleCopyWordHTML = async () => {
    const el = sheetRef.current;
    if (!el) return;

    try {
      // Create a self-contained styled wrapper matching standard Word layouts
      const htmlContent = `
        <div style="font-family: Arial, sans-serif; font-size: 11pt; color: #000000; line-height: 1.4; max-width: 6.5in; margin: 0 auto; padding: 0.5in;">
          ${el.innerHTML}
        </div>
      `;

      // Use standard modern Clipboard API
      const blob = new Blob([htmlContent], { type: "text/html" });
      const plainBlob = new Blob([el.innerText], { type: "text/plain" });
      
      const item = new ClipboardItem({
        "text/html": blob,
        "text/plain": plainBlob
      });

      await navigator.clipboard.write([item]);
      setCopiedHTML(true);
      setTimeout(() => setCopiedHTML(false), 2000);
    } catch (err) {
      console.error("HTML Copy failed, falling back to basic copying", err);
      // Fallback
      try {
        await navigator.clipboard.writeText(el.innerText);
        setCopiedHTML(true);
        setTimeout(() => setCopiedHTML(false), 2000);
      } catch (innerErr) {
        alert("Clipboard copying not supported in this frame. Try opening in a new tab.");
      }
    }
  };

  // 2. Copy as Plain Text
  const handleCopyPlainText = async () => {
    const el = sheetRef.current;
    if (!el) return;

    try {
      await navigator.clipboard.writeText(el.innerText);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch (err) {
      console.error("Plain text copy failed", err);
    }
  };

  // 3. Download raw text file (.txt)
  const handleDownloadText = () => {
    const el = sheetRef.current;
    if (!el) return;

    const element = document.createElement("a");
    const file = new Blob([el.innerText], { type: "text/plain;charset=utf-8" });
    element.href = URL.createObjectURL(file);
    element.download = `${resumeData.contactInfo.name.replace(/\s+/g, "_")}_Resume.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="flex flex-col h-full max-h-[85vh]" id="resume-preview-container">
      {/* Control Buttons Panel */}
      <div className="p-4 border border-slate-200 border-b-0 rounded-t-xl bg-white flex flex-wrap items-center justify-between gap-3 shrink-0" id="preview-controls">
        <div className="flex items-center gap-2">
          <FileText className="w-5 h-5 text-slate-700" />
          <h3 className="text-sm font-serif font-bold text-slate-900 tracking-tight uppercase">Resume Sheet</h3>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            id="btn-copy-word-html"
            onClick={handleCopyWordHTML}
            className="text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-mono uppercase tracking-wider px-3.5 py-2 rounded transition-all shadow-sm flex items-center gap-1.5"
            title="Copies rich layout. When pasted into Microsoft Word, it perfectly preserves bold, alignment, and bullet points."
          >
            {copiedHTML ? (
              <>
                <Check className="w-3.5 h-3.5 text-white" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy to MS Word
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-copy-plain-text"
            onClick={handleCopyPlainText}
            className="text-xs bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-mono uppercase tracking-wider px-3 py-2 rounded flex items-center gap-1 transition-all"
            title="Copy plain ASCII text for quick online application fields."
          >
            {copiedText ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                Copied Text
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                Copy Plain
              </>
            )}
          </button>

          <button
            type="button"
            id="btn-download-txt"
            onClick={handleDownloadText}
            className="text-xs bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium px-3 py-2 rounded transition-all"
            title="Download .txt Resume File"
          >
            <Download className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Sheet Frame Container */}
      <div className="flex-1 overflow-y-auto p-5 md:p-8 bg-[#f8f9fa] border border-slate-200 border-t-0 rounded-b-xl flex justify-center" id="resume-sheet-scroller">
        
        {/* ATS formatted actual sheet. Perfect Arial layout, high contrast, clean margins, NO tables/columns/text-boxes */}
        <div 
          ref={sheetRef}
          id="ats-resume-sheet"
          className="bg-white text-black p-8 md:p-12 shadow-sm rounded-md w-full max-w-[8.5in] min-h-[11in] text-left leading-relaxed text-[13px] md:text-[14px] select-text select-all"
          style={{ fontFamily: "Arial, sans-serif" }}
        >
          {/* 1. FULL NAME */}
          <div style={{ textAlign: "center", marginBottom: "6px" }} id="resume-name-header">
            <h1 style={{ fontSize: "22px", fontWeight: "bold", margin: "0 0 4px 0", textTransform: "uppercase", letterSpacing: "0.5px" }}>
              {resumeData.contactInfo.name || "YOUR NAME"}
            </h1>
          </div>

          {/* 2. CONTACT INFORMATION */}
          <div style={{ textAlign: "center", fontSize: "11.5px", color: "#333333", marginBottom: "16px", borderBottom: "1.5px solid #000000", paddingBottom: "10px" }} id="resume-contact-sub">
            <span>{resumeData.contactInfo.phone || "Phone"}</span>
            <span style={{ margin: "0 8px" }}>|</span>
            <span>{resumeData.contactInfo.email || "Email"}</span>
            
            {resumeData.contactInfo.location && (
              <>
                <span style={{ margin: "0 8px" }}>|</span>
                <span>{resumeData.contactInfo.location}</span>
              </>
            )}

            {resumeData.contactInfo.linkedin && (
              <>
                <span style={{ margin: "0 8px" }}>|</span>
                <span>{resumeData.contactInfo.linkedin}</span>
              </>
            )}

            {resumeData.contactInfo.github && (
              <>
                <span style={{ margin: "0 8px" }}>|</span>
                <span>{resumeData.contactInfo.github}</span>
              </>
            )}
          </div>

          {/* 3. CAREER OBJECTIVE */}
          <div style={{ marginBottom: "16px" }} id="resume-objective-sec">
            <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
              CAREER OBJECTIVE
            </h2>
            <p style={{ margin: "0", fontSize: "11.5px", textAlign: "justify", lineHeight: "1.45", color: "#374151" }}>
              {resumeData.careerObjective || "Passionate and detail-oriented computer science graduate eager to..."}
            </p>
          </div>

          {/* 4. EDUCATION */}
          <div style={{ marginBottom: "16px" }} id="resume-education-sec">
            <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
              EDUCATION
            </h2>
            <div style={{ marginBottom: "4px", fontSize: "11.5px", color: "#374151" }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold" }} className="flex justify-between font-bold text-slate-900">
                <span>{resumeData.education.college || "Your University"}</span>
                <span>Passing Year: {resumeData.education.yearOfPassing || "2026"}</span>
              </div>
              <div style={{ display: "flex", justifyContent: "space-between" }} className="flex justify-between italic text-slate-600 mt-0.5">
                <span>{resumeData.education.degree || "Your Degree"}</span>
                <span style={{ fontWeight: "bold" }} className="font-semibold">CGPA: {resumeData.education.cgpa || "N/A"}</span>
              </div>
            </div>
          </div>

          {/* 5. TECHNICAL SKILLS */}
          <div style={{ marginBottom: "16px" }} id="resume-skills-sec">
            <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
              TECHNICAL SKILLS
            </h2>
            <div style={{ fontSize: "11.5px", margin: "0", lineHeight: "1.5", color: "#374151" }}>
              {resumeData.technicalSkills.languages && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Programming Languages:</strong> {resumeData.technicalSkills.languages}
                </div>
              )}
              {resumeData.technicalSkills.frameworks && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Frameworks & Libraries:</strong> {resumeData.technicalSkills.frameworks}
                </div>
              )}
              {resumeData.technicalSkills.databases && (
                <div style={{ marginBottom: "3px" }}>
                  <strong>Databases:</strong> {resumeData.technicalSkills.databases}
                </div>
              )}
              {resumeData.technicalSkills.tools && (
                <div>
                  <strong>Developer Tools & Infrastructure:</strong> {resumeData.technicalSkills.tools}
                </div>
              )}
            </div>
          </div>

          {/* 6. PROJECTS */}
          {resumeData.projects && resumeData.projects.length > 0 && (
            <div style={{ marginBottom: "16px" }} id="resume-projects-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                PROJECTS
              </h2>
              {resumeData.projects.map((proj, index) => (
                <div key={proj.id || index} style={{ marginBottom: "10px" }} id={`resume-project-item-${index}`}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: "12px" }} className="flex justify-between font-bold text-slate-900">
                    <span>{proj.title}</span>
                    <span style={{ fontWeight: "normal", fontSize: "11px", fontStyle: "italic" }} className="text-slate-500">({proj.techStack})</span>
                  </div>
                  <ul style={{ margin: "3px 0 0 0", paddingLeft: "16px", fontSize: "11.5px", listStyleType: "disc", color: "#374151" }}>
                    {getBullets(proj.description).map((bullet, bIdx) => (
                      <li key={bIdx} style={{ marginBottom: "2px", textAlign: "justify" }}>{bullet}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* 7. INTERNSHIP */}
          {resumeData.internship && resumeData.internship.company && (
            <div style={{ marginBottom: "16px" }} id="resume-internship-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                INTERNSHIP
              </h2>
              <div style={{ marginBottom: "4px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", fontWeight: "bold", fontSize: "12px" }} className="flex justify-between font-bold text-slate-900">
                  <span>{resumeData.internship.company}</span>
                  <span style={{ fontSize: "11px", fontWeight: "normal" }} className="text-slate-500">{resumeData.internship.duration}</span>
                </div>
                <div style={{ fontStyle: "italic", fontSize: "11.5px", marginBottom: "3px" }} className="text-slate-600">
                  {resumeData.internship.role}
                </div>
                <ul style={{ margin: "0", paddingLeft: "16px", fontSize: "11.5px", listStyleType: "disc", color: "#374151" }}>
                  {getBullets(resumeData.internship.description).map((bullet, bIdx) => (
                    <li key={bIdx} style={{ marginBottom: "2px", textAlign: "justify" }}>{bullet}</li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {/* 8. CERTIFICATIONS */}
          {resumeData.certifications && resumeData.certifications.length > 0 && (
            <div style={{ marginBottom: "16px" }} id="resume-certifications-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                CERTIFICATIONS
              </h2>
              <ul style={{ margin: "0", paddingLeft: "16px", fontSize: "11.5px", listStyleType: "disc", color: "#374151" }}>
                {resumeData.certifications.map((cert, index) => (
                  <li key={cert.id || index} style={{ marginBottom: "2px" }}>
                    <strong>{cert.name}</strong> – {cert.issuer} ({cert.year})
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* 9. ACHIEVEMENTS */}
          {resumeData.achievements && (
            <div style={{ marginBottom: "16px" }} id="resume-achievements-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                ACHIEVEMENTS
              </h2>
              <ul style={{ margin: "0", paddingLeft: "16px", fontSize: "11.5px", listStyleType: "disc", color: "#374151" }}>
                {getBullets(resumeData.achievements).map((ach, index) => (
                  <li key={index} style={{ marginBottom: "2px" }}>{ach}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 10. SOFT SKILLS */}
          {resumeData.softSkills && (
            <div style={{ marginBottom: "16px" }} id="resume-softskills-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                SOFT SKILLS
              </h2>
              <div style={{ fontSize: "11.5px", margin: "0", color: "#374151" }}>
                {resumeData.softSkills}
              </div>
            </div>
          )}

          {/* 11. LANGUAGES */}
          {resumeData.languages && (
            <div style={{ marginBottom: "16px" }} id="resume-languages-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                LANGUAGES
              </h2>
              <div style={{ fontSize: "11.5px", margin: "0", color: "#374151" }}>
                {resumeData.languages}
              </div>
            </div>
          )}

          {/* 12. HOBBIES */}
          {resumeData.hobbies && (
            <div style={{ marginBottom: "8px" }} id="resume-hobbies-sec">
              <h2 style={{ fontSize: "12px", fontWeight: "bold", textTransform: "uppercase", margin: "0 0 6px 0", letterSpacing: "1px", color: "#111827", borderBottom: "1px solid #111827", paddingBottom: "2px" }}>
                HOBBIES
              </h2>
              <div style={{ fontSize: "11.5px", margin: "0", color: "#374151" }}>
                {resumeData.hobbies}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
