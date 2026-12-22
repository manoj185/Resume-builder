import React from 'react';
import {
  Briefcase,
  GraduationCap,
  Cpu,
  FolderGit2,
  Sparkles,
  Clock,
  Globe,
  Award,
  User,
  Building,
  History,
  BookOpen,
  Wrench,
  Code2,
  Terminal,
  Flame,
  Rocket,
  Laptop,
  Layers,
  Zap,
  Target,
  Star,
  ShieldCheck,
  PieChart,
  Activity,
  Compass,
  Languages,
  MessageSquare,
  CheckCircle2,
  BadgeCheck,
  FileText,
  AlignLeft,
  Asterisk,
  Bookmark,
  LucideIcon,
} from 'lucide-react';
import { SectionType, SectionIconsConfig, SectionIconStyle } from '../types';

export const SECTION_DEFAULT_ICONS: Record<SectionType, string> = {
  summary: 'User',
  experience: 'Briefcase',
  education: 'GraduationCap',
  skills: 'Cpu',
  projects: 'FolderGit2',
  strengths: 'Sparkles',
  dayInLife: 'Clock',
  languages: 'Globe',
  certifications: 'Award',
  custom: 'Bookmark',
  coverLetter: 'FileText',
};

export const AVAILABLE_SECTION_ICONS: Record<string, LucideIcon> = {
  Briefcase,
  GraduationCap,
  Cpu,
  FolderGit2,
  Sparkles,
  Clock,
  Globe,
  Award,
  User,
  Building,
  History,
  BookOpen,
  Wrench,
  Code2,
  Terminal,
  Flame,
  Rocket,
  Laptop,
  Layers,
  Zap,
  Target,
  Star,
  ShieldCheck,
  PieChart,
  Activity,
  Compass,
  Languages,
  MessageSquare,
  CheckCircle2,
  BadgeCheck,
  FileText,
  AlignLeft,
  Asterisk,
  Bookmark,
};

interface SectionHeaderIconProps {
  sectionId: SectionType;
  config?: SectionIconsConfig;
  primaryColor?: string;
  size?: number;
  className?: string;
}

export const SectionHeaderIcon: React.FC<SectionHeaderIconProps> = ({
  sectionId,
  config,
  primaryColor = '#2563eb',
  size = 15,
  className = '',
}) => {
  // If icons are explicitly turned off
  if (config?.enabled === false) return null;

  const style: SectionIconStyle = config?.style || 'minimal';
  const iconName = config?.customIcons?.[sectionId] || SECTION_DEFAULT_ICONS[sectionId] || 'Sparkles';
  const IconComponent = AVAILABLE_SECTION_ICONS[iconName] || Sparkles;

  if (style === 'badge') {
    return (
      <span
        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 shadow-2xs ${className}`}
        style={{
          backgroundColor: `${primaryColor}15`,
          color: primaryColor,
        }}
      >
        <IconComponent style={{ width: `${size}px`, height: `${size}px` }} />
      </span>
    );
  }

  if (style === 'accent') {
    return (
      <span
        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 shadow-2xs ${className}`}
        style={{
          backgroundColor: primaryColor,
          color: '#ffffff',
        }}
      >
        <IconComponent style={{ width: `${size}px`, height: `${size}px` }} />
      </span>
    );
  }

  if (style === 'outlined') {
    return (
      <span
        className={`w-6 h-6 rounded-md border flex items-center justify-center shrink-0 ${className}`}
        style={{
          borderColor: `${primaryColor}40`,
          backgroundColor: `${primaryColor}08`,
          color: primaryColor,
        }}
      >
        <IconComponent style={{ width: `${size}px`, height: `${size}px` }} />
      </span>
    );
  }

  // Default 'minimal'
  return (
    <IconComponent
      className={`shrink-0 ${className}`}
      style={{
        width: `${size + 1}px`,
        height: `${size + 1}px`,
        color: primaryColor,
      }}
    />
  );
};
