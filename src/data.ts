/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ResumeData } from "./types";

export const SAMPLE_RESUME_DATA: ResumeData = {
  contactInfo: {
    name: "Priya Sharma",
    phone: "+91 98765 43210",
    email: "priyasharma.dev@gmail.com",
    linkedin: "linkedin.com/in/priyasharma-codes",
    github: "github.com/priyasharma-dev",
    location: "Bengaluru, Karnataka, India"
  },
  careerObjective: "Detail-oriented and highly motivated Computer Science graduate with strong hands-on skills in full-stack engineering, Python scripting, and Java application design. Seeking a fresher Software Engineer role to deploy robust web portals, automate complex backend routines, and collaborate in high-performance agile development cycles.",
  education: {
    college: "National Institute of Technology (NIT)",
    degree: "Bachelor of Technology (B.Tech) in Computer Science and Engineering",
    cgpa: "8.85 / 10.0",
    yearOfPassing: "2026"
  },
  technicalSkills: {
    languages: "Python, Java, JavaScript, SQL, HTML/CSS",
    frameworks: "React, Node.js, Express, Django, Spring Boot",
    databases: "PostgreSQL, MongoDB, SQLite",
    tools: "Git, GitHub, Docker, Postman, AWS (S3, EC2)"
  },
  projects: [
    {
      id: "proj-1",
      title: "AgroMarket: Full-Stack Agriculture E-Commerce Portal",
      techStack: "React, Django REST Framework, PostgreSQL",
      description: "Spearheaded the development of a fully responsive web portal for regional farmers to list products, utilizing React and Django REST Framework.\nEngineered secure end-to-end token-based authentication and integrated Stripe payment pipelines for transactional security.\nOptimized PostgreSQL index paths and query structures, reducing API state response latency by 35%."
    },
    {
      id: "proj-2",
      title: "LogiRoute: Python Automated Delivery Dispatch Planner",
      techStack: "Python, NetworkX, Tkinter",
      description: "Architected a routing engine using Dijkstra's algorithm to compute shortest paths for logistical delivery trucks.\nModeled real-world traffic network graphs with NetworkX, achieving a 20% decrease in average delivery transit times.\nDesigned a graphical route dashboard using Tkinter to visualize graph paths, nodes, and live dispatch routes."
    }
  ],
  internship: {
    company: "TechVantage Software Solutions",
    role: "Software Engineer Intern",
    duration: "May 2025 - July 2025 (3 Months)",
    description: "Collaborated with senior software architects to debug, patch, and build enterprise-grade REST APIs using Java and Spring Boot.\nAuthored robust unit tests with JUnit and Mockito, increasing backend code coverage from 72% to 92%.\nResolved 15+ high-priority developer-facing bugs in the development staging database server, enhancing stability."
  },
  certifications: [
    {
      id: "cert-1",
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      year: "2025"
    },
    {
      id: "cert-2",
      name: "Java SE 17 Developer Specialist Certificate",
      issuer: "Oracle",
      year: "2025"
    }
  ],
  achievements: "Secured 1st Place out of 120+ competing engineering teams at HackSprint Hackathon (2025).\nSolved 300+ competitive programming challenges on LeetCode with an active max rating of 1650.",
  softSkills: "Analytical Problem Solving, Technical Communication, Agile Teamwork, Detail Orientation",
  languages: "English (Professional Fluent), Hindi (Conversational)",
  hobbies: "Competitive Programming, Open-source Collaboration, Playing Chess",
  targetRole: "Software Engineer"
};
