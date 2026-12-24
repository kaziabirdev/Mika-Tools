import {
  Type, Image as ImageIcon, FileText, Share2, Code2, ShieldCheck, Calculator, ArrowLeftRight, Sparkles, AudioLines, GraduationCap, type LucideIcon,
} from 'lucide-react';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: LucideIcon;
  accent: string; // tailwind-safe hex used inline
  accentText: string; // AA-compliant text/icon color on light surfaces
  accentTextDark: string; // AA-compliant text/icon color on dark surfaces
  description: string;
}

export const CATEGORIES: Category[] = [
  { id: 'text', name: 'Text Tools', slug: 'text', icon: Type, accent: '#0ea5e9', accentText: '#0a75a6', accentTextDark: '#0ea5e9', description: 'Convert, count, compare and clean text instantly.' },
  { id: 'image', name: 'Image Tools', slug: 'image', icon: ImageIcon, accent: '#ec4899', accentText: '#cd1570', accentTextDark: '#ec4899', description: 'Compress, resize, filter and convert images locally.' },
  { id: 'pdf', name: 'PDF Tools', slug: 'pdf', icon: FileText, accent: '#ef4444', accentText: '#d41212', accentTextDark: '#ef4444', description: 'Merge, split and build PDFs without uploading them.' },
  { id: 'social', name: 'Social & Mockups', slug: 'social', icon: Share2, accent: '#f59e0b', accentText: '#996206', accentTextDark: '#f59e0b', description: 'Code cards and chat mockups ready to share.' },
  { id: 'developer', name: 'Developer & CSS', slug: 'developer', icon: Code2, accent: '#22c55e', accentText: '#167f3d', accentTextDark: '#22c55e', description: 'JSON, Base64, JWT and CSS generators for builders.' },
  { id: 'security', name: 'Color, QR & Security', slug: 'security', icon: ShieldCheck, accent: '#8b5cf6', accentText: '#7a44f5', accentTextDark: '#9d71f7', description: 'QR codes, color palettes, passwords and hashes.' },
  { id: 'calculators', name: 'Calculators', slug: 'calculators', icon: Calculator, accent: '#14b8a6', accentText: '#0e7c70', accentTextDark: '#14b8a6', description: 'Age, BMI, loans, interest, salary and everyday math.' },
  { id: 'converters', name: 'Converters', slug: 'converters', icon: ArrowLeftRight, accent: '#f97316', accentText: '#b44c05', accentTextDark: '#f97316', description: 'Length, weight, temperature, data, sizes and more — exact factors.' },
  { id: 'generators', name: 'Generators', slug: 'generators', icon: Sparkles, accent: '#eab308', accentText: '#8c6b05', accentTextDark: '#eab308', description: 'Usernames, barcodes, fake data, sitemaps and random everything.' },
  { id: 'audio-file', name: 'Audio & File', slug: 'audio-file', icon: AudioLines, accent: '#06b6d4', accentText: '#04768a', accentTextDark: '#06b6d4', description: 'Record, trim and visualise audio; zip, merge and analyse files locally.' },
  { id: 'education', name: 'Education & Everyday', slug: 'education', icon: GraduationCap, accent: '#6366f1', accentText: '#5054ef', accentTextDark: '#6c6ff2', description: 'Study tools: tables, flashcards, chemistry, graphs and calendars.' },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
