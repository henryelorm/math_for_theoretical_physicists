export interface Question {
  id: string;
  prompt: string;
  options: string[];
  answer: number;
  hint: string;
  explanation: string;
}

export interface Section { id: string; title: string; html: string }
export interface Lesson {
  subtitle: string;
  time: string;
  prerequisiteText?: string;
  goals: string[];
  sections: Section[];
  questions: Question[];
  reflection: string;
  sourceIds?: string[];
  sourceScope?: string;
}

export interface Unit {
  id: number;
  title: string;
  module: string;
  moduleIndex: number;
  order: number;
  available: boolean;
  requires: number[];
  recommended: number[];
  scope?: string;
}

export interface StudyRecord {
  notes: string;
  reflection: string;
  answers: Record<string, number>;
  firstAnswers: Record<string, number | null>;
  reviewed: boolean;
  assisted: boolean;
}
export interface StudyState { version: 1; records: Record<string, StudyRecord> }
