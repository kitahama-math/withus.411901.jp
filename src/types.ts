export type GradeLevel = '1' | '2' | '3' | 'all';

export type ScienceField = 'all' | 'physics' | 'chemistry' | 'biology' | 'earth';

export type QuestionField = 'physics' | 'chemistry' | 'biology' | 'earth';

export type DifficultyLevel = 'basic' | 'standard' | 'advanced';

export type ExamPurpose =
  | 'regular_exam'
  | 'retest_followup'
  | 'proficiency_test'
  | 'entrance_exam';

export type QuestionType = 'multiple_choice' | 'short_answer' | 'calculation' | 'descriptive';

export type QuestionStructure = 'grouped' | 'flat';

export type SwapAction =
  | 'similar'
  | 'replace'
  | 'to_descriptive'
  | 'to_calculation'
  | 'to_multiple_choice'
  | 'to_short_answer'
  | 'easier'
  | 'harder'
  | 'custom';

export interface TableData {
  caption?: string;
  headers: string[];
  rows: string[][];
}

export interface DiagramData {
  kind: 'svg_preset' | 'image';
  presetId?: string;
  imageUrl?: string;
  caption?: string;
  widthPercent?: number; // 40 - 100
}

export interface ScienceQuestion {
  id: string;
  number: number; // In flat mode: [1], [2]. In grouped mode: (1), (2) within section
  grade: '1' | '2' | '3';
  field: QuestionField;
  unit: string;
  type: QuestionType;
  difficulty: DifficultyLevel;
  question: string;
  diagram?: DiagramData;
  tableData?: TableData;
  choices?: string[];
  answer: string;
  acceptedAnswers?: string[];
  unitLabel?: string;
  hint: string;
  explanation: string;
  keyPoint: string;
  commonMistake?: string;
  rubricPoints?: string[];
  points?: number;
}

export interface ScienceSection {
  id: string;
  number: number; // 大問 1, 2, 3...
  grade: '1' | '2' | '3';
  field: QuestionField;
  unit: string;
  title: string;
  leadText: string;
  diagram?: DiagramData;
  tableData?: TableData;
  isCrossCurricular?: boolean;
  crossTags?: string[];
  subQuestions: ScienceQuestion[];
}

export interface Worksheet {
  id: string;
  title: string;
  grade: GradeLevel;
  field: ScienceField;
  units: string[];
  difficulty: DifficultyLevel;
  purpose?: ExamPurpose;
  questionTypes: QuestionType[];
  structure?: QuestionStructure;
  customFocus?: string;
  headerNote?: string;
  dateLabel?: string;
  createdAt: string;
  questions: ScienceQuestion[];
  sections?: ScienceSection[];
}

export interface GenerateProblemsPayload {
  title?: string;
  grade: GradeLevel;
  field: ScienceField;
  units: string[];
  difficulty: DifficultyLevel;
  purpose?: ExamPurpose;
  structure: QuestionStructure;
  questionCount: number;
  sectionCount: number;
  subQuestionsPerSection: number;
  questionTypes: QuestionType[];
  orderPreset?: string;
  customFocus?: string;
  includeDiagrams?: boolean;
}

export type AppNavTab = 'create' | 'saved';

export type SheetTab = 'worksheet' | 'answer_sheet' | 'model_answers' | 'explanations';

export type PrintScope =
  | 'all'
  | 'student'
  | 'teacher'
  | 'worksheet'
  | 'answer_sheet'
  | 'model_answers'
  | 'explanations';

export type PrintColumns = 1 | 2;

export type PrintFontSize = 'sm' | 'md' | 'lg';

export type PrintDensity = 'compact' | 'normal' | 'spacious';

export type HeaderStyle = 'test' | 'handout';

export interface PrintSettings {
  columns: PrintColumns;
  fontSize: PrintFontSize;
  density: PrintDensity;
  showPoints: boolean;
  showHints: boolean;
  showUnitMeta: boolean;
  showCommonMistake: boolean;
  showDiagrams: boolean;
  headerStyle: HeaderStyle;
}
