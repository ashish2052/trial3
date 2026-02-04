
export interface Question {
  id: number;
  text: string;
  options: string[];
  correctAnswer: string;
}

export enum QuizState {
  START = 'START',
  QUIZ = 'QUIZ',
  PROPOSAL = 'PROPOSAL',
  SUCCESS = 'SUCCESS'
}
