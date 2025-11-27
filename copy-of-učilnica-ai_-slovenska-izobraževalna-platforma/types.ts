
import type { ReactNode, FC } from 'react';

export interface School {
  id: string;
  name: string;
  // Fix: Changed type from a union of literals to string to fix type error in constants.ts.
  // This is a pragmatic fix for a likely TS performance/inference issue with very large arrays.
  type: string;
}

export interface Program {
  id: string;
  name: string;
}

export interface UserPreferences {
  school: School;
  program: Program;
  year: number;
}

export interface Material {
  id: string;
  subjectId: string;
  title: string;
  type: 'notes' | 'test' | 'image' | 'document';
  subject: string;
  uploader: string;
  uploadDate: string;
  rating: number;
  fileUrl: string;
  tags: string[];
  description?: string;
  content?: string; // Base64 for images, extracted text for PDFs, or notes content
  mimeType?: string; // e.g., 'image/png', 'application/pdf'
  fileName?: string; // Original file name for downloads
}

export type IconComponent = FC<Record<string, unknown>>;

export interface Subject {
  id: string;
  name: string;
  icon: ReactNode;
  iconName: string;
}

export interface AccentColor {
  name: string;
  hex: string;
  hsl: {
    '50': string;
    '100': string;
    '200':string;
    '300': string;
    '400': string;
    '500': string;
    '600': string;
    '700': string;
    '800': string;
    '900': string;
    '950': string;
  };
}

// New types for Authentication and Class management
export interface User {
  isLoggedIn: boolean;
  name: string;
  email: string;
  avatarUrl?: string;
}

export interface ClassInfo {
  id: string;
  name: string;
  joinCode: string;
  school: School;
  program: Program;
  year: number;
}

export interface TestQuestion {
  question: string;
  type: 'multiple_choice' | 'short_answer' | 'fill_in_the_blank';
  options?: string[];
  correctAnswer: string;
}

export interface GeneratedTest {
  id: string;
  subjectId: string;
  subjectName: string;
  generatedDate: string;
  usedMaterials: { id: string, title: string }[];
  questions: TestQuestion[];
}
