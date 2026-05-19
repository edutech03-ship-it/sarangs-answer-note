export type Subject = '국어' | '영어' | '수학' | '과학' | '역사';

export interface AnalysisResult {
  subject: Subject;
  topic: string;
  concepts: string[];
  summary: string;
}

export interface GeneratedProblem {
  id: number;
  question: string;
  answer: string;
  hint?: string;
  type: 'multiple_choice' | 'fill_blank' | 'short_answer';
  options?: string[];
}

export interface ConceptSummary {
  unit: string;
  keyConcepts: string[];
  fillBlankProblems: FillBlankProblem[];
}

export interface FillBlankProblem {
  id: number;
  sentence: string;
  blanks: string[];
}

export interface GenerateRequest {
  imageBase64: string;
  subject: Subject;
  count: number;
}

export interface GenerateResponse {
  analysis: AnalysisResult;
  problems: GeneratedProblem[];
  conceptSummary: ConceptSummary;
}
