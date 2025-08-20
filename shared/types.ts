export interface User {
  id: string;
  username: string;
  role: 'student' | 'teacher';
  name: string;
}

export interface Student extends User {
  role: 'student';
  studentId: string;
}

export interface Teacher extends User {
  role: 'teacher';
}

export interface Question {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number; // index of correct option
}

export interface Quiz {
  id: string;
  title: string;
  category: string;
  questions: Question[];
  timeLimit: number; // in minutes
  createdBy: string; // teacher id
  createdAt: Date;
}

export interface QuizAttempt {
  id: string;
  studentId: string;
  quizId: string;
  answers: number[]; // array of selected option indices
  score: number;
  completedAt: Date;
  timeSpent: number; // in seconds
}

export interface LoginRequest {
  username: string;
  password: string;
  role: 'student' | 'teacher';
}

export interface AuthResponse {
  user: Student | Teacher;
  token: string;
}

export interface QuizSubmissionRequest {
  quizId: string;
  answers: number[];
  timeSpent: number;
}

export interface QuizSubmissionResponse {
  score: number;
  correctCount: number;
  totalQuestions: number;
  correctAnswers: number[];
  questionResults: boolean[];
  attempt: QuizAttempt;
}

export const QUIZ_CATEGORIES = [
  'Mathematics',
  'Science', 
  'History',
  'Geography',
  'Literature',
  'Computer Science',
  'Physics',
  'Chemistry',
  'Biology',
  'General Knowledge'
] as const;

export type QuizCategory = typeof QUIZ_CATEGORIES[number];
