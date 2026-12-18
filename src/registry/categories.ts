import {
  Type, Image as ImageIcon, FileText, Share2, Code2, ShieldCheck, Calculator, type LucideIcon,
} from 'lucide-react';

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: LucideIcon;
  accent: string; // tailwind-safe hex used inline
  description: string;
}

export const CATEGORIES: Category[] = [
  { id: 'text', name: 'Text Tools', slug: 'text', icon: Type, accent: '#0ea5e9', description: 'Convert, count, compare and clean text instantly.' },
  { id: 'image', name: 'Image Tools', slug: 'image', icon: ImageIcon, accent: '#ec4899', description: 'Compress, resize, filter and convert images locally.' },
  { id: 'pdf', name: 'PDF Tools', slug: 'pdf', icon: FileText, accent: '#ef4444', description: 'Merge, split and build PDFs without uploading them.' },
  { id: 'social', name: 'Social & Mockups', slug: 'social', icon: Share2, accent: '#f59e0b', description: 'Code cards and chat mockups ready to share.' },
  { id: 'developer', name: 'Developer & CSS', slug: 'developer', icon: Code2, accent: '#22c55e', description: 'JSON, Base64, JWT and CSS generators for builders.' },
  { id: 'security', name: 'Color, QR & Security', slug: 'security', icon: ShieldCheck, accent: '#8b5cf6', description: 'QR codes, color palettes, passwords and hashes.' },
  { id: 'calculators', name: 'Calculators', slug: 'calculators', icon: Calculator, accent: '#14b8a6', description: 'Age, BMI, loans, interest, salary and everyday math.' },
];

export const categoryById = (id: string) => CATEGORIES.find((c) => c.id === id);
export const categoryBySlug = (slug: string) => CATEGORIES.find((c) => c.slug === slug);
