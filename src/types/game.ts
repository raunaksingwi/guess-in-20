export interface GameEntry {
  id: string;
  type: 'question' | 'guess';
  content: string;
  response: string;
  questionNumber?: number;
  isCorrect?: boolean;
  hint?: string;
}

export type GamePhase = 'intro' | 'waiting' | 'playing' | 'won' | 'lost' | 'gave_up';

export interface GameState {
  gamePhase: GamePhase;
  questionsUsed: number;
  maxQuestions: number;
  gameHistory: GameEntry[];
  secretItem: string;
  isLoading: boolean;
}

// Screen component props
export interface GameIntroScreenProps {
  onStartGame: () => void;
}

export interface GamePlayScreenProps {
  questionsUsed: number;
  maxQuestions: number;
  gameHistory: GameEntry[];
  isLoading: boolean;
  onSendMessage: (message: string) => void;
  onGiveUp: () => void;
}

export interface GameEndScreenProps {
  gameResult: 'won' | 'lost' | 'gave_up';
  secretItem: string;
  questionsUsed: number;
  gameHistory: GameEntry[];
  onPlayAgain: () => void;
  onBackToIntro?: () => void;
}