/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface ContactInfo {
  name: string;
  phone: string;
  email: string;
  linkedin: string;
  github: string;
  location: string;
}

export interface Education {
  college: string;
  degree: string;
  cgpa: string;
  yearOfPassing: string;
}

export interface TechnicalSkills {
  languages: string;
  frameworks: string;
  databases: string;
  tools: string;
}

export interface Project {
  id: string;
  title: string;
  techStack: string;
  description: string; // Bullet points separated by newlines
}

export interface Internship {
  company: string;
  role: string;
  duration: string;
  description: string; // Bullet points separated by newlines
}

export interface Certification {
  id: string;
  name: string;
  issuer: string;
  year: string;
}

export interface ResumeData {
  contactInfo: ContactInfo;
  careerObjective: string;
  education: Education;
  technicalSkills: TechnicalSkills;
  projects: Project[];
  internship: Internship;
  certifications: Certification[];
  achievements: string; // Bullet points or text
  softSkills: string; // Comma separated or list
  languages: string; // Comma separated or list
  hobbies: string; // Comma separated or list
  targetRole: 'Software Engineer' | 'Python Developer' | 'Java Developer' | 'Full Stack Developer';
}

export interface ProjectSuggestion {
  original: string;
  suggested: string;
}

export interface ATSReview {
  score: number;
  improvements: string[];
  missingSkills: string[];
  projectSuggestions: ProjectSuggestion[];
  objectiveSuggestions: string[];
}
