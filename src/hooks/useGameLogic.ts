import { useState, useCallback } from 'react';
import { GameEntry, GamePhase } from '../types/game';
import { LLMGameService } from '../services/llmService';
import { ErrorCreators, AppError } from '../utils/errorHandling';

export const useGameLogic = () => {
  const [gamePhase, setGamePhase] = useState<GamePhase>('intro');
  const [questionsUsed, setQuestionsUsed] = useState(0);
  const [gameHistory, setGameHistory] = useState<GameEntry[]>([]);
  const [secretItem, setSecretItem] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [llmService] = useState(() => new LLMGameService());
  // Audio feedback will be handled by AudioManager in ChatInterface

  const maxQuestions = 20;

  const startNewGame = useCallback(async () => {
    setIsLoading(true);
    setGamePhase('waiting');

    try {
      // Let Claude select the secret item
      const newItem = await llmService.selectSecretItem();
      setSecretItem(newItem);
      setQuestionsUsed(0);
      setGameHistory([]);
      setGamePhase('playing');
    } catch (error) {
      console.error("Failed to start game:", error);

      // Create structured error if it's not already one
      if (!(error as any).type || !(error as any).severity) {
        ErrorCreators.gameLogicError(
          'Failed to start new game',
          error as Error,
          {
            component: 'useGameLogic',
            action: 'start_new_game'
          }
        );
      }

      setGamePhase('intro');
    } finally {
      setIsLoading(false);
    }
  }, [llmService]);

  const handleMessage = useCallback(async (message: string) => {
    if (gamePhase !== 'playing' || questionsUsed >= maxQuestions) return;

    setIsLoading(true);

    try {
      const llmResponse = await llmService.evaluateInput(message, questionsUsed);

      if (llmResponse.type === 'clarification') {
        // Handle clarification - does NOT count as a question
        const newEntry: GameEntry = {
          id: Date.now().toString(),
          type: 'question',
          content: message,
          response: llmResponse.content,
          questionNumber: undefined // No question number for clarifications
        };

        setGameHistory(prev => [...prev, newEntry]);
        // Don't increment questionsUsed for clarifications
      } else {
        // All other inputs count as questions
        const newQuestionCount = questionsUsed + 1;

        if (llmResponse.type === 'guess_evaluation') {
          // Handle as guess - but still counts as a question
          const newEntry: GameEntry = {
            id: Date.now().toString(),
            type: 'guess',
            content: message,
            response: llmResponse.content,
            isCorrect: llmResponse.isCorrect,
            questionNumber: newQuestionCount
          };

          setGameHistory(prev => [...prev, newEntry]);
          setQuestionsUsed(newQuestionCount);

          if (llmResponse.isCorrect) {
            // Player won with correct guess
            setGamePhase('won');
          } else {
            // Incorrect guess, but game continues if questions remain
            if (newQuestionCount >= maxQuestions) {
              setGamePhase('lost');
            }
          }
        } else {
          // Handle as regular question
          const newEntry: GameEntry = {
            id: Date.now().toString(),
            type: 'question',
            content: message,
            response: llmResponse.content,
            questionNumber: newQuestionCount
          };

          setGameHistory(prev => [...prev, newEntry]);
          setQuestionsUsed(newQuestionCount);

          // Audio feedback will be handled by text-to-speech

          // Check if game should end due to question limit
          if (newQuestionCount >= maxQuestions) {
            setGamePhase('lost');
          }
        }
      }
    } catch (error) {
      console.error("Failed to get response:", error);

      // Create structured error if it's not already one
      if (!(error as any).type || !(error as any).severity) {
        ErrorCreators.gameLogicError(
          'Failed to process user message',
          error as Error,
          {
            component: 'useGameLogic',
            action: 'handle_message',
            message,
            questionsUsed
          }
        );
      }

      // Add error message to game history for user feedback
      const errorEntry: GameEntry = {
        id: Date.now().toString(),
        type: 'question',
        content: message,
        response: 'Sorry, there was an error processing your message. Please try again.',
        questionNumber: undefined // Don't count error responses as questions
      };

      setGameHistory(prev => [...prev, errorEntry]);
    } finally {
      setIsLoading(false);
    }
  }, [gamePhase, questionsUsed, maxQuestions, llmService]);

  const resetGame = useCallback(() => {
    setGamePhase('intro');
    setQuestionsUsed(0);
    setGameHistory([]);
    setSecretItem('');
    setIsLoading(false);
  }, []);

  const giveUp = useCallback(() => {
    if (gamePhase === 'playing') {
      setGamePhase('gave_up');

      // Add a system message showing the answer
      const giveUpEntry: GameEntry = {
        id: Date.now().toString(),
        type: 'question',
        content: "I give up. What was the answer?",
        response: `The answer was "${secretItem}". Better luck next time!`,
        questionNumber: questionsUsed + 1
      };

      setGameHistory(prev => [...prev, giveUpEntry]);
      setQuestionsUsed(prev => prev + 1);
    }
  }, [gamePhase, secretItem, questionsUsed]);

  return {
    gamePhase,
    questionsUsed,
    maxQuestions,
    gameHistory,
    secretItem,
    isLoading,
    startNewGame,
    handleMessage,
    resetGame,
    giveUp
  };
};