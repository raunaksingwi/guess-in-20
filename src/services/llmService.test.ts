import { LLMGameService } from './llmService';

// Mock fetch for testing
const mockFetch = jest.fn() as jest.MockedFunction<typeof fetch>;
(global as any).fetch = mockFetch;

describe('LLMGameService', () => {
  let service: LLMGameService;

  beforeEach(() => {
    service = new LLMGameService();
    mockFetch.mockClear();
  });

  describe('selectSecretItem', () => {
    it('should successfully select a secret item', async () => {
      const mockResponse = {
        content: 'apple',
        type: 'item_selection'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        status: 200,
        statusText: 'OK'
      } as Response);

      const result = await service.selectSecretItem();

      expect(result).toBe('apple');
      expect(service.getSecretItem()).toBe('apple');
      expect(mockFetch).toHaveBeenCalledWith(
        'https://jzvrquzwwhrpxkvkukgd.supabase.co/functions/v1/game-llm',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'select_secret_item'
          })
        })
      );
    });

    it('should handle API errors', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
        statusText: 'Internal Server Error',
        text: async () => 'Server error',
        json: async () => ({ error: 'Server error' })
      } as Response);

      try {
        const result = await service.selectSecretItem();
        console.log('Unexpected success result:', result);
        fail('Expected function to throw, but it succeeded');
      } catch (error) {
        console.log('Caught error:', error);
        expect(error.message).toContain('Failed to select secret item from API');
      }
    });

    it('should handle network errors', async () => {
      mockFetch.mockRejectedValueOnce(new Error('Network error'));

      try {
        const result = await service.selectSecretItem();
        console.log('Unexpected success result:', result);
        fail('Expected function to throw, but it succeeded');
      } catch (error) {
        console.log('Caught error:', error);
        expect(error.message).toContain('Failed to select secret item from API');
      }
    });
  });

  describe('evaluateInput', () => {
    beforeEach(async () => {
      // Set up a secret item first
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ content: 'apple', type: 'item_selection' }),
        status: 200,
        statusText: 'OK'
      } as Response);
      await service.selectSecretItem();
      mockFetch.mockClear();
    });

    it('should evaluate a question and return answer', async () => {
      const mockResponse = {
        content: 'yes',
        type: 'answer'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        status: 200,
        statusText: 'OK'
      } as Response);

      const result = await service.evaluateInput('Is it a fruit?', 1);

      expect(result).toEqual({
        content: 'yes',
        type: 'answer'
      });
      expect(mockFetch).toHaveBeenCalledWith(
        'https://jzvrquzwwhrpxkvkukgd.supabase.co/functions/v1/game-llm',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            action: 'evaluate_input',
            userInput: 'Is it a fruit?',
            questionCount: 1,
            secretItem: 'apple'
          })
        })
      );
    });

    it('should handle guess evaluation', async () => {
      const mockResponse = {
        content: 'Correct! You got it!',
        type: 'guess_evaluation',
        isCorrect: true
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        status: 200,
        statusText: 'OK'
      } as Response);

      const result = await service.evaluateInput('apple', 5);

      expect(result).toEqual({
        content: 'Correct! You got it!',
        type: 'guess_evaluation',
        isCorrect: true
      });
    });

    it('should handle clarification requests', async () => {
      const mockResponse = {
        content: 'Sorry, I am not sure about that. Could you ask a more specific question?',
        type: 'clarification'
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockResponse,
        status: 200,
        statusText: 'OK'
      } as Response);

      const result = await service.evaluateInput('Is it nice?', 3);

      expect(result).toEqual({
        content: 'Sorry, I am not sure about that. Could you ask a more specific question?',
        type: 'clarification'
      });
    });

    it('should handle API errors during evaluation', async () => {
      mockFetch.mockResolvedValueOnce({
        ok: false,
        status: 408,
        statusText: 'Request Timeout',
        text: async () => 'Request timed out',
        json: async () => ({ error: 'Request timed out' })
      } as Response);

      try {
        const result = await service.evaluateInput('Is it red?', 2);
        console.log('Unexpected success result:', result);
        fail('Expected function to throw, but it succeeded');
      } catch (error) {
        console.log('Caught error:', error);
        expect(error.message).toContain('Failed to evaluate user input via API');
      }
    });
  });

  describe('error handling and timeout logic', () => {
    it('should preserve error handling patterns', async () => {
      // Test that console.error is called on errors
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation();

      mockFetch.mockRejectedValueOnce(new Error('Network failure'));

      try {
        const result = await service.selectSecretItem();
        console.log('Unexpected success result:', result);
        fail('Expected function to throw, but it succeeded');
      } catch (error) {
        console.log('Caught error:', error);
        expect(error.message).toContain('Failed to select secret item from API');
      }

      // Check that error logging occurred (the exact format may vary)
      expect(consoleSpy).toHaveBeenCalled();
      expect(consoleSpy.mock.calls.some(call => 
        call[0].includes('selectSecretItem error') || call[0].includes('Fetch error')
      )).toBe(true);

      consoleSpy.mockRestore();
    });

    it('should preserve logging patterns', async () => {
      const consoleSpy = jest.spyOn(console, 'log').mockImplementation();

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ content: 'test', type: 'answer' }),
        status: 200,
        statusText: 'OK'
      } as Response);

      await service.selectSecretItem();

      expect(consoleSpy).toHaveBeenCalledWith('🎯 selectSecretItem called - using NEW edge function implementation');
      expect(consoleSpy).toHaveBeenCalledWith('🚀 callBackend called with:', expect.any(Object));

      consoleSpy.mockRestore();
    });
  });
});