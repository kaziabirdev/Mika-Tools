import { lazy, type ComponentType, type LazyExoticComponent } from 'react';
import {
  CaseSensitive, WholeWord, GitCompareArrows, Eraser, Shrink, Crop, Wand2, Repeat,
  Files, Scissors, FileImage, Code, MessagesSquare, Braces, Binary, KeyRound,
  Paintbrush, QrCode, Palette, Lock, Wrench,
  Cake, HeartPulse, Percent, Landmark, BadgePercent, Receipt, HandCoins,
  TrendingUp, PiggyBank, GraduationCap, Scale, Wallet, Fuel, CalendarRange, Timer,
  type LucideIcon,
} from 'lucide-react';
import meta from './tools-meta.json';

export interface ToolMeta {
  slug: string;
  name: string;
  categoryId: string;
  shortDescription: string;
  keywords: string[];
  featured: boolean;
  icon: string;
  howToSteps: string[];
  faqs: { q: string; a: string }[];
}

export interface Tool extends ToolMeta {
  iconComponent: LucideIcon;
  component: LazyExoticComponent<ComponentType>;
}

const ICONS: Record<string, LucideIcon> = {
  CaseSensitive, WholeWord, GitCompareArrows, Eraser, Shrink, Crop, Wand2, Repeat,
  Files, Scissors, FileImage, Code, MessagesSquare, Braces, Binary, KeyRound,
  Paintbrush, QrCode, Palette, Lock,
  Cake, HeartPulse, Percent, Landmark, BadgePercent, Receipt, HandCoins,
  TrendingUp, PiggyBank, GraduationCap, Scale, Wallet, Fuel, CalendarRange, Timer,
};

// Every tool is code-split: heavy libraries load only on that tool's page.
const COMPONENTS: Record<string, LazyExoticComponent<ComponentType>> = {
  'case-converter': lazy(() => import('../tools/case-converter')),
  'word-counter': lazy(() => import('../tools/word-counter')),
  'diff-checker': lazy(() => import('../tools/diff-checker')),
  'whitespace-cleaner': lazy(() => import('../tools/whitespace-cleaner')),
  'image-compressor': lazy(() => import('../tools/image-compressor')),
  'image-resizer-cropper': lazy(() => import('../tools/image-resizer-cropper')),
  'image-filters-censor': lazy(() => import('../tools/image-filters-censor')),
  'image-format-converter': lazy(() => import('../tools/image-format-converter')),
  'pdf-merger': lazy(() => import('../tools/pdf-merger')),
  'pdf-splitter': lazy(() => import('../tools/pdf-splitter')),
  'images-to-pdf': lazy(() => import('../tools/images-to-pdf')),
  'code-to-image': lazy(() => import('../tools/code-to-image')),
  'chat-mockup-generator': lazy(() => import('../tools/chat-mockup-generator')),
  'json-formatter': lazy(() => import('../tools/json-formatter')),
  'base64-url-tool': lazy(() => import('../tools/base64-url-tool')),
  'jwt-decoder': lazy(() => import('../tools/jwt-decoder')),
  'css-generator': lazy(() => import('../tools/css-generator')),
  'qr-generator': lazy(() => import('../tools/qr-generator')),
  'color-palette-tool': lazy(() => import('../tools/color-palette-tool')),
  'password-hash-generator': lazy(() => import('../tools/password-hash-generator')),
  'age-calculator': lazy(() => import('../tools/age-calculator')),
  'bmi-calculator': lazy(() => import('../tools/bmi-calculator')),
  'percentage-calculator': lazy(() => import('../tools/percentage-calculator')),
  'loan-emi-calculator': lazy(() => import('../tools/loan-emi-calculator')),
  'discount-calculator': lazy(() => import('../tools/discount-calculator')),
  'gst-vat-calculator': lazy(() => import('../tools/gst-vat-calculator')),
  'tip-calculator': lazy(() => import('../tools/tip-calculator')),
  'compound-interest-calculator': lazy(() => import('../tools/compound-interest-calculator')),
  'simple-interest-calculator': lazy(() => import('../tools/simple-interest-calculator')),
  'gpa-calculator': lazy(() => import('../tools/gpa-calculator')),
  'unit-price-calculator': lazy(() => import('../tools/unit-price-calculator')),
  'salary-calculator': lazy(() => import('../tools/salary-calculator')),
  'fuel-cost-calculator': lazy(() => import('../tools/fuel-cost-calculator')),
  'date-difference-calculator': lazy(() => import('../tools/date-difference-calculator')),
  'time-duration-calculator': lazy(() => import('../tools/time-duration-calculator')),
};

export const TOOLS: Tool[] = (meta as ToolMeta[]).map((m) => ({
  ...m,
  iconComponent: ICONS[m.icon] ?? Wrench,
  component: COMPONENTS[m.slug],
}));

export const toolBySlug = (slug: string) => TOOLS.find((t) => t.slug === slug);
export const toolsByCategory = (categoryId: string) => TOOLS.filter((t) => t.categoryId === categoryId);
export const featuredTools = () => TOOLS.filter((t) => t.featured);
export const relatedTools = (tool: Tool, count = 3) =>
  TOOLS.filter((t) => t.categoryId === tool.categoryId && t.slug !== tool.slug).slice(0, count);

export function searchTools(query: string): Tool[] {
  const q = query.trim().toLowerCase();
  if (!q) return TOOLS;
  return TOOLS.filter((t) =>
    [t.name, t.shortDescription, t.categoryId, ...t.keywords].join(' ').toLowerCase().includes(q),
  );
}
