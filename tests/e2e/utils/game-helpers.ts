import { Page, Locator, expect } from '@playwright/test';

/**
 * Game testing utilities for the 20 Questions game
 */
export class GameHelpers {
  constructor(private page: Page) {}

  /**
   * Navigate to the game and wait for it to load
   */
  async navigateToGame(): Promise<void> {
    await this.page.goto('/');
    await this.page.waitForLoadState('networkidle');
    await expect(this.page.locator('[data-testid="game-container"]')).toBeVisible();
  }

  /**
   * Start a new game
   */
  async startNewGame(): Promise<void> {
    const startButton = this.page.locator('[data-testid="start-game-button"]');
    await expect(startButton).toBeVisible();
    await startButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Answer a question with Yes/No
   */
  async answerQuestion(answer: 'yes' | 'no'): Promise<void> {
    const button = this.page.locator(`[data-testid="${answer}-button"]`);
    await expect(button).toBeVisible();
    await expect(button).toBeEnabled();
    await button.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the current question text
   */
  async getCurrentQuestion(): Promise<string> {
    const questionElement = this.page.locator('[data-testid="current-question"]');
    await expect(questionElement).toBeVisible();
    return await questionElement.textContent() || '';
  }

  /**
   * Get the current question number
   */
  async getQuestionNumber(): Promise<number> {
    const questionNumberElement = this.page.locator('[data-testid="question-number"]');
    await expect(questionNumberElement).toBeVisible();
    const text = await questionNumberElement.textContent() || '0';
    return parseInt(text.match(/\d+/)?.[0] || '0', 10);
  }

  /**
   * Get the list of previous questions and answers
   */
  async getQuestionHistory(): Promise<Array<{ question: string; answer: string }>> {
    const historyItems = this.page.locator('[data-testid="question-history-item"]');
    const count = await historyItems.count();
    const history = [];

    for (let i = 0; i < count; i++) {
      const item = historyItems.nth(i);
      const question = await item.locator('[data-testid="history-question"]').textContent() || '';
      const answer = await item.locator('[data-testid="history-answer"]').textContent() || '';
      history.push({ question, answer });
    }

    return history;
  }

  /**
   * Wait for AI to make a guess
   */
  async waitForGuess(): Promise<string> {
    const guessElement = this.page.locator('[data-testid="ai-guess"]');
    await expect(guessElement).toBeVisible({ timeout: 30000 });
    return await guessElement.textContent() || '';
  }

  /**
   * Respond to AI's guess
   */
  async respondToGuess(correct: boolean): Promise<void> {
    const button = this.page.locator(`[data-testid="${correct ? 'correct' : 'incorrect'}-guess-button"]`);
    await expect(button).toBeVisible();
    await button.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Check if the game is over
   */
  async isGameOver(): Promise<boolean> {
    const gameOverElement = this.page.locator('[data-testid="game-over"]');
    return await gameOverElement.isVisible();
  }

  /**
   * Get the game result (win/lose)
   */
  async getGameResult(): Promise<'win' | 'lose' | null> {
    if (!(await this.isGameOver())) {
      return null;
    }

    const winElement = this.page.locator('[data-testid="game-win"]');
    const loseElement = this.page.locator('[data-testid="game-lose"]');

    if (await winElement.isVisible()) {
      return 'win';
    } else if (await loseElement.isVisible()) {
      return 'lose';
    }

    return null;
  }

  /**
   * Reset the game
   */
  async resetGame(): Promise<void> {
    const resetButton = this.page.locator('[data-testid="reset-game-button"]');
    await expect(resetButton).toBeVisible();
    await resetButton.click();
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Verify game state consistency
   */
  async verifyGameState(): Promise<void> {
    // Check that question number is within valid range
    const questionNumber = await this.getQuestionNumber();
    expect(questionNumber).toBeGreaterThanOrEqual(1);
    expect(questionNumber).toBeLessThanOrEqual(20);

    // Check that history matches current question number
    const history = await this.getQuestionHistory();
    expect(history.length).toBe(questionNumber - 1);

    // Check that UI elements are in consistent state
    if (!(await this.isGameOver())) {
      await expect(this.page.locator('[data-testid="current-question"]')).toBeVisible();
      await expect(this.page.locator('[data-testid="yes-button"]')).toBeVisible();
      await expect(this.page.locator('[data-testid="no-button"]')).toBeVisible();
    }
  }

  /**
   * Play a complete game with predefined answers
   */
  async playGameWithAnswers(answers: Array<'yes' | 'no'>): Promise<void> {
    await this.startNewGame();

    for (const answer of answers) {
      if (await this.isGameOver()) {
        break;
      }

      await this.answerQuestion(answer);
      await this.verifyGameState();

      // Check if AI made a guess
      const guessElement = this.page.locator('[data-testid="ai-guess"]');
      if (await guessElement.isVisible()) {
        // For testing purposes, we'll say the guess is incorrect to continue the game
        await this.respondToGuess(false);
      }
    }
  }

  /**
   * Wait for loading states to complete
   */
  async waitForStableState(): Promise<void> {
    await this.page.waitForLoadState('networkidle');
    await this.page.waitForTimeout(500); // Small buffer for animations
  }
}

/**
 * Test data helpers
 */
export class TestDataHelpers {
  /**
   * Generate test scenarios for different game outcomes
   */
  static getTestScenarios() {
    return {
      quickWin: ['yes', 'yes', 'yes'] as Array<'yes' | 'no'>,
      mixedAnswers: ['yes', 'no', 'yes', 'no', 'yes'] as Array<'yes' | 'no'>,
      allNo: Array(10).fill('no') as Array<'yes' | 'no'>,
      allYes: Array(10).fill('yes') as Array<'yes' | 'no'>,
    };
  }

  /**
   * Generate random answers for stress testing
   */
  static generateRandomAnswers(count: number): Array<'yes' | 'no'> {
    return Array.from({ length: count }, () =>
      Math.random() > 0.5 ? 'yes' : 'no'
    );
  }
}