export type SubjectType = "Mathematics" | "Physics" | "Chemistry" | "Biology";
export type ExamBoardType = "AQA" | "Edexcel" | "OCR";
export type TierType = "Higher" | "Foundation";

export interface GcseQuestion {
  id: string;
  topic: string;
  questionText: string;
  marks: number;
  context?: string;
  questionType: "multiple-choice" | "short-answer";
  options?: string[];
  correctOption?: string;
  examTips: string;
  sampleAnswer: string;
  markScheme: string[];
}

export interface GradingResult {
  marksAwarded: number;
  grade: string;
  feedback: string;
  stepByStepExplanation: string;
  matchingCriteria: string[];
}

export interface KeyTerm {
  word: string;
  definition: string;
}

export interface CoreConcept {
  title: string;
  explanation: string;
  formulaOrFact?: string;
}

export interface CommonMistake {
  mistake: string;
  correction: string;
}

export interface WorkedExample {
  question: string;
  stepByStepSolution: string;
  examinerNote: string;
}

export interface QuizQuestion {
  questionText: string;
  questionType: "multiple-choice" | "short-answer";
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface LessonPlan {
  id: string;
  subject: SubjectType;
  examBoard: ExamBoardType;
  title: string;
  introduction: string;
  keyTerminology: KeyTerm[];
  coreConcepts: CoreConcept[];
  commonMistakes: CommonMistake[];
  examChecklist: string[];
  workedExample: WorkedExample;
  quizQuestions: QuizQuestion[];
  generatedAt: string;
}

export interface StudySessionLog {
  id: string;
  timestamp: string;
  subject: SubjectType;
  topic: string;
  activityType: "quiz" | "lesson" | "chat";
  score?: string; // e.g., "4/5 marks" or "80%"
  grade?: string; // e.g., "Grade 8"
}

export interface UserProfile {
  name: string;
  targetGrade: string; // e.g., "7", "8", "9"
  examBoard: ExamBoardType;
  tier: TierType;
  streak: number;
  lastStudyDate: string | null;
  xp: number;
  savedLessonIds: string[];
  completedQuestionIds: string[];
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string;
  unlocked: boolean;
  unlockedAt?: string;
  category: "streak" | "subject" | "score" | "marathon";
  condition: string;
  progress: number;
  maxProgress: number;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  avatar: string;
  subjectFocus: SubjectType;
  xp: number;
  streak: number;
  isCurrentUser?: boolean;
}

