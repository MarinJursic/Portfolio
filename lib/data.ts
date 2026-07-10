import React from "react";
import { FaReact } from "react-icons/fa";
import { LuGraduationCap } from "react-icons/lu";
import honeycomb from "../public/honeycomb.png";
import dashboard from "../public/dashboard.png";
import siteboost  from "../public/siteboost.png";
import cortex from "../public/cortex.png";
import penprom from "../public/penprom.png";
import rocketwizard from "../public/rocketwizard.png";

export const links = [
  {
    name: "Home",
    hash: "#home",
  },
  {
    name: "About",
    hash: "#about",
  },
  {
    name: "Projects",
    hash: "#projects",
  },
  {
    name: "Skills",
    hash: "#skills",
  },
  {
    name: "Experience",
    hash: "#experience",
  },
  {
    name: "Contact",
    hash: "#contact",
  },
] as const;

export const experiencesData = [
  {
    title: "Bachelor's Degree in Computer Science",
    location: "Zagreb, Croatia",
    description:
      "Completed a bachelor's degree in computer science, with work across algorithms, data structures, databases, and software development.",
    icon: React.createElement(LuGraduationCap),
    date: "2023 - 2025",
  },
  {
    title: "Master's Degree in Computer Science",
    location: "Zagreb, Croatia",
    description:
      "Started a master's degree in computer science in 2026, continuing advanced study in software engineering, AI systems, and product development.",
    icon: React.createElement(LuGraduationCap),
    date: "2026 - present",
  },
  {
    title: "Full Stack Software Engineer - Freelance",
    location: "Freelance",
    description:
      "Built client web products across authentication, subscriptions, payments, dashboards, responsive pages, analytics, and production-ready React and Next.js interfaces.",
    icon: React.createElement(FaReact),
    date: "2021 - present",
  },
] as const;

export const projectsData = [
  {
    title: "Cortex",
    description:
      "Full-stack AI product combining a Python runtime and Next.js frontend for multimodal content analysis that maps text, audio, and video to predicted brain-region activation and emotion insights.",
    tags: ["Next.js", "TypeScript", "Python", "FastAPI", "Three.js", "AI/ML"],
    imageUrl: cortex,
  },
  {
    title: "PenProm",
    description:
      "Multilingual website for a trade and logistics company with localized pages, service routing, partner branding, SEO metadata, and responsive industrial-sector storytelling.",
    tags: ["Next.js", "TypeScript", "React", "next-intl", "SEO", "Responsive"],
    imageUrl: penprom,
  },
  {
    title: "RocketWizard",
    description:
      "Copy trading product interface with onboarding, trader discovery, dashboard views, account flows, subscriptions, and payment integrations.",
    tags: ["React", "Next.js", "MongoDB", "Auth", "Payments", "Subscriptions"],
    imageUrl: rocketwizard,
  },
  {
    title: "Honeycomb",
    description:
      "Software as a Service for managing and tracking tasks. I was the full-stack developer. It has features like user authentication, task management and analytics.",
    tags: ["Next.js", "Firebase", "Redux"],
    imageUrl: honeycomb,
  },
  {
    title: "EBankc",
    description:
      "DeFi banking app for managing your finances. Includes responsive design, multiple pages, and user authentication.",
    tags: ["React", "TypeScript", "Next.js", "Redux", "Framer Motion"],
    imageUrl: dashboard,
  },
  {
    title: "SiteBoost",
    description:
      "Web app for managing and tracking website performance. I was the full-stack developer. It has features like user authentication, payment system, dashboard and many more.",
    tags: ["React", "Next.js", "Redux", "Tailwind", "Framer Motion"],
    imageUrl: siteboost,
  },
] as const;

export const skillsData = [
  "HTML",
  "CSS",
  "JavaScript",
  "TypeScript",
  "React",
  "Next.js",
  "SCSS/Sass",
  "CSS Modules",
  "Node.js",
  "Express.js",
  "Git",
  "Tailwind CSS",
  "Prisma",
  "MongoDB",
  "Redux",
  "GraphQL",
  "Framer Motion",
  "Figma",
  "Material UI",
  "MUI Icons",
  "Lucide React",
  "TanStack Query",
  "React Hook Form",
  "TipTap",
  "next-intl",
  "REST APIs",
  "FastAPI",
  "Uvicorn",
  "Pydantic",
  "RabbitMQ/Pika",
  "PostgreSQL",
  "SignalR",
  "Strapi",
  "OpenAPI TypeScript codegen",
  "Python",
  "NumPy",
  "pandas",
  "SciPy",
  "scikit-learn",
  "HDBSCAN",
  "kneed",
  "UMAP",
  "sentence-transformers",
  "PyTorch",
  "spaCy",
  "NLTK",
  "KeyBERT",
  "langdetect",
  "Embeddings",
  "Clustering",
  "LoRA",
  "DoRA",
  "Model Evaluation",
  "GitHub Actions",
  "Docker",
  "Docker Compose",
  "Vercel",
  "Azure",
  "Azure Key Vault",
  "Sentry",
  "Biome",
  "Jest",
  "Playwright",
  "Gitleaks",
  "SAST",
  "pre-commit/pre-push hooks",
  "Next Bundle Analyzer",
  "pnpm",
  "Turbopack",
  "Responsive Design",
  "UI Implementation",
  "Payment Integrations",
  "Analytics",
  "SEO",
  "Accessibility",
  "Performance Optimization",
  "Internationalization",
  "Component Libraries",
  "Design Systems",
  "Release Workflows",
] as const;
