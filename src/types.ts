export interface UserData {
  ecoCoins: number;
  streak: number;
  unlockedSDGs: number[];
}

export interface HabitData {
  waterIntake: number;
  mealLogged: boolean;
  moodLogged: boolean;
  cardsRead: number;
  quizCompleted: boolean;
}

export interface AnalysisResult {
  calories: number;
  healthScore: number;
  tip: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  category: string;
  difficulty: string;
}

export interface QuizStatus {
  completed: boolean;
  score?: number;
  totalQuestions?: number;
  coinsEarned?: number;
}

export interface QuizSubmitResult {
  score: number;
  totalQuestions: number;
  coinsEarned: number;
  perfectScore: boolean;
  results: Array<{
    questionId: number;
    correct: boolean;
    correctIndex: number;
  }>;
  user: UserData;
}
