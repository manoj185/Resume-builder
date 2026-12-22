export type TemplateId = 
  | 'modern'       // Enhancv signature modern with sleek header & badge highlights
  | 'compact'      // High-density 1-page layout for experienced professionals
  | 'executive'    // Elegant serif headings with refined formal lines
  | 'creative'     // Dynamic colored sidebar & visual strength meters
  | 'minimalist'   // Ultra-clean Swiss style with generous whitespace
  | 'technical';   // Developer/engineer focused with tech tags & project links

export type FontCategory = 'sans' | 'serif' | 'mono';

export type FontChoice = 
  | 'modern' 
  | 'serif' 
  | 'classic' 
  | 'mono'
  | string;

export interface TypographyConfig {
  category: FontCategory;
  fontFamily: string; // e.g. "Plus Jakarta Sans", "Merriweather", "Inter", "Playfair Display"
  headingFontFamily?: string;
  pairMode?: 'unified' | 'serif-heading-sans-body' | 'sans-heading-serif-body' | 'custom';
  fontSizeAdjust?: number;
}

export type SpacingDensity = 'compact' | 'normal' | 'spacious';
export type LayoutMode = 'two-column-left' | 'two-column-right' | 'single-column';
export type AvatarShape = 'circle' | 'rounded' | 'square';

export interface PersonalInfo {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  linkedin: string;
  github: string;
  photoUrl: string;
  showPhoto: boolean;
}

export interface ExperienceItem {
  id: string;
  company: string;
  position: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  bullets: string[];
}

export interface EducationItem {
  id: string;
  school: string;
  degree: string;
  location: string;
  startDate: string;
  endDate: string;
  grade: string;
  highlights?: string[];
}

export interface SkillItem {
  id: string;
  name: string;
  level: number; // 1 to 5
  category: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  subtitle: string;
  link: string;
  description: string;
  bullets: string[];
}

// Enhancv Signature Feature: "A Day of My Life" / "My Time" breakdown
export interface DayActivityItem {
  id: string;
  label: string;
  percentage: number; // e.g., 40% Coding, 25% Architecture, etc.
  color?: string;
}

// Enhancv Signature Feature: "Proudest Achievement" / "Key Strengths"
export interface StrengthItem {
  id: string;
  title: string;
  description: string;
  icon?: string;
}

export interface LanguageItem {
  id: string;
  language: string;
  fluency: string; // Native, Fluent, Proficient, Conversational
  level: number; // 1 to 5
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
  link?: string;
}

export interface CustomSectionItem {
  id: string;
  title: string;
  subtitle?: string;
  date?: string;
  description?: string;
}

export interface CustomSection {
  id: string;
  sectionTitle: string;
  items: CustomSectionItem[];
}

export type SectionType = 
  | 'summary'
  | 'experience'
  | 'education'
  | 'skills'
  | 'projects'
  | 'strengths'
  | 'dayInLife'
  | 'languages'
  | 'certifications'
  | 'custom'
  | 'coverLetter';

export type DocumentMode = 'resume' | 'coverLetter';

export interface CoverLetterData {
  recipientName: string;
  recipientTitle: string;
  companyName: string;
  companyAddress: string;
  date: string;
  subject: string;
  salutation: string;
  body: string;
  signoff: string;
}

export interface SectionMeta {
  id: SectionType;
  label: string;
  visible: boolean;
  column: 'left' | 'right' | 'main'; // For 2-column layouts
}

export type WatermarkType = 'text' | 'image';
export type WatermarkLayer = 'behind' | 'over';
export type WatermarkImagePlacement = 'center' | 'cover' | 'tile' | 'top';

export interface WatermarkConfig {
  enabled: boolean;
  type: WatermarkType;
  text?: string;
  fontSize?: number; // e.g. 24 to 96 pt/px
  color?: string;
  opacity?: number; // 0.02 to 0.4
  angle?: number; // -45, -30, 0, 45
  repeat?: boolean; // tiled repeat vs centered stamp
  imageUrl?: string;
  imageOpacity?: number; // 0.02 to 0.4
  imagePlacement?: WatermarkImagePlacement;
  imageScale?: number; // percentage, e.g. 20 to 120
  layer?: WatermarkLayer; // 'behind' or 'over'
  brandingWatermark?: boolean; // Subtle 'Created with Resume Builder' watermark at bottom of PDF export
}

export type HeatmapStyle = 'matrix' | 'treemap' | 'compact';
export type HeatmapColorScheme = 'primary' | 'thermal' | 'emerald' | 'violet';

export interface SkillsHeatmapConfig {
  enabled: boolean;
  style: HeatmapStyle;
  colorScheme: HeatmapColorScheme;
  showLegend: boolean;
  showSkillCount: boolean;
  replaceBadges: boolean; // if true, replaces standard text tags; if false, displays alongside
  showSeniorityLabels: boolean;
}

export type QRCodePosition = 'header-right' | 'header-left' | 'sidebar-bottom' | 'footer';
export type QRCodeTarget = 'linkedin' | 'website' | 'github' | 'custom';

export interface QRCodeConfig {
  enabled: boolean;
  target: QRCodeTarget;
  customUrl?: string;
  position: QRCodePosition;
  size: number; // 60 to 100 px
  label?: string;
  showLabel: boolean;
}

export type SectionIconStyle = 'minimal' | 'badge' | 'accent' | 'outlined';

export interface SectionIconsConfig {
  enabled: boolean;
  style: SectionIconStyle;
  customIcons?: Partial<Record<SectionType, string>>;
}

export interface DesignConfig {
  template: TemplateId;
  primaryColor: string;
  font: FontChoice;
  typography?: TypographyConfig;
  density: SpacingDensity;
  layout: LayoutMode;
  avatarShape: AvatarShape;
  watermark?: WatermarkConfig;
  brandingWatermark?: boolean; // Subtle 'Created with Resume Builder' branding watermark at bottom of PDF
  skillsHeatmap?: SkillsHeatmapConfig;
  qrCode?: QRCodeConfig;
  sectionIcons?: SectionIconsConfig;
}

export interface ResumeData {
  id: string;
  name: string;
  updatedAt: string;
  personal: PersonalInfo;
  summary: string;
  experiences: ExperienceItem[];
  educations: EducationItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  strengths: StrengthItem[];
  dayInLife: DayActivityItem[];
  languages: LanguageItem[];
  certifications: CertificationItem[];
  customSections: CustomSection[];
  sections: SectionMeta[];
  design: DesignConfig;
  coverLetter?: CoverLetterData;
}

export interface SavedResumeSummary {
  id: string;
  userId: string;
  title: string;
  documentMode?: DocumentMode;
  createdAt?: string;
  updatedAt?: string;
}
