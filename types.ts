
export type AppState = 'setup' | 'exam' | 'result';
export type ExamMode = 'full' | 'subject-wise';

export interface UserAnswers {
  [questionNumber: number]: string;
}

export interface SubjectSection {
  name: string;
  start: number;
  end: number;
}

export interface SubjectScore {
  name: string;
  correct: number;
  wrong: number;
  score: number;
}

export interface ExamConfig {
  mode: ExamMode;
  totalQuestions: number;
  correctValue: number;
  negativeValue: number;
  examId: string;
  durationMinutes: number;
  answerKey: UserAnswers;
  facultyName: string;
  unitName: string;
  subjects?: SubjectSection[];
  selectedSubjectNames?: string[];
}

export interface ExamResult {
  totalScore: number;
  correctCount: number;
  wrongCount: number;
  skippedCount: number;
  accuracy: number;
  maxScore: number;
  subjectBreakdown: SubjectScore[];
  userAnswers: UserAnswers;
}
