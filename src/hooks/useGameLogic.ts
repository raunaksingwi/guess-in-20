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

    // Create entry ID that we can reference later
    const entryId = Date.now().toString();
    const newQuestionCount = questionsUsed + 1;

    // Immediately add the user's message to the history
    const pendingEntry: GameEntry = {
      id: entryId,
      type: 'question', // We'll update this if it's a guess
      content: message,
      response: '', // Empty response initially
      questionNumber: newQuestionCount
    };

    setGameHistory(prev => [...prev, pendingEntry]);
    setQuestionsUsed(newQuestionCount);
    setIsLoading(true);

    try {
      const llmResponse = await llmService.evaluateInput(message, questionsUsed);

      // Update the existing entry with the response
      setGameHistory(prev => prev.map(entry => {
        if (entry.id === entryId) {
          if (llmResponse.type === 'clarification') {
            // Handle clarification - revert question count since it doesn't count
            setQuestionsUsed(questionsUsed); // Reset to original count
            return {
              ...entry,
              response: llmResponse.content,
              questionNumber: undefined, // No question number for clarifications
              hint: llmResponse.hint
            };
          } else if (llmResponse.type === 'guess_evaluation') {
            // Update as guess
            const updatedEntry = {
              ...entry,
              type: 'guess' as const,
              response: llmResponse.content,
              isCorrect: llmResponse.isCorrect,
              questionNumber: newQuestionCount,
              hint: llmResponse.hint
            };

            if (llmResponse.isCorrect) {
              // Player won with correct guess
              setGamePhase('won');
            } else {
              // Incorrect guess, but game continues if questions remain
              if (newQuestionCount >= maxQuestions) {
                setGamePhase('lost');
              }
            }

            return updatedEntry;
          } else {
            // Handle as regular question
            const updatedEntry = {
              ...entry,
              response: llmResponse.content,
              questionNumber: newQuestionCount,
              hint: llmResponse.hint
            };

            // Check if game should end due to question limit
            if (newQuestionCount >= maxQuestions) {
              setGamePhase('lost');
            }

            return updatedEntry;
          }
        }
        return entry;
      }));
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

      // Update the pending entry with error message
      setGameHistory(prev => prev.map(entry => {
        if (entry.id === entryId) {
          return {
            ...entry,
            response: 'Sorry, there was an error processing your message. Please try again.',
            questionNumber: undefined // Don't count error responses as questions
          };
        }
        return entry;
      }));
      
      // Reset question count since this was an error
      setQuestionsUsed(questionsUsed);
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