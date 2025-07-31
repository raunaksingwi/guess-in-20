import { ErrorCreators, RetryHandler } from '../utils/errorHandling';

interface LLMGameResponse {
  type: 'answer' | 'clarification' | 'item_selection' | 'guess_evaluation';
  content: string;
  isCorrect?: boolean;
  selectedItem?: string;
  hint?: string;
}

interface BackendRequestData {
  userInput?: string;
  questionCount?: number;
  secretItem?: string;
}

interface BackendResponse {
  content: string;
  type: 'answer' | 'clarification' | 'item_selection' | 'guess_evaluation';
  isCorrect?: boolean;
  selectedItem?: string;
  hint?: string;
}

export class LLMGameService {
  private secretItem: string = '';

  async selectSecretItem(): Promise<string> {
    console.log('🎯 selectSecretItem called - using NEW edge function implementation');

    try {
      const response = await RetryHandler.withRetry(
        () => this.callBackend('select_secret_item', {}),
        3, // max retries
        1000 // initial delay
      );
      this.secretItem = response.content;
      return this.secretItem;
    } catch (error) {
      console.error('❌ selectSecretItem error:', error);

      // Create structured error
      const appError = ErrorCreators.apiError(
        'Failed to select secret item from API',
        undefined,
        error as Error,
        {
          component: 'LLMGameService',
          action: 'select_secret_item'
        }
      );

      throw appError;
    }
  }

  async evaluateInput(userInput: string, questionCount: number): Promise<LLMGameResponse> {
    try {
      const response = await RetryHandler.withRetry(
        () => this.callBackend('evaluate_input', {
          userInput,
          questionCount,
          secretItem: this.secretItem
        }),
        3, // max retries
        1000 // initial delay
      );
      console.log('✅ evaluateInput response:', response);
      return response;
    } catch (error) {
      console.error('❌ evaluateInput error:', error);

      // Create structured error
      const appError = ErrorCreators.apiError(
        'Failed to evaluate user input via API',
        undefined,
        error as Error,
        {
          component: 'LLMGameService',
          action: 'evaluate_input',
          userInput,
          questionCount
        }
      );

      throw appError;
    }
  }

  private async callBackend(action: string, data: BackendRequestData): Promise<BackendResponse> {
    const url = 'https://jzvrquzwwhrpxkvkukgd.supabase.co/functions/v1/game-llm';
    console.log('🚀 callBackend called with:', { action, data, url });

    const requestBody = {
      action,
      ...data
    };

    console.log('📤 Request body:', JSON.stringify(requestBody, null, 2));

    try {
      // Add timeout to fetch request
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal
      });

      clearTimeout(timeoutId);
      console.log('📥 Response status:', response.status, response.statusText);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Backend error response:', errorText);

        // Check if it's a network error or API error
        if (response.status === 0 || !navigator.onLine) {
          throw ErrorCreators.networkError(
            `Network error: ${response.statusText}`,
            new Error(errorText),
            {
              component: 'LLMGameService',
              action: 'api_call',
              url,
              requestBody
            }
          );
        } else {
          throw ErrorCreators.apiError(
            `API error: ${response.statusText} - ${errorText}`,
            response.status,
            new Error(errorText),
            {
              component: 'LLMGameService',
              action: 'api_call',
              url,
              requestBody
            }
          );
        }
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error('❌ Fetch error:', error);

      // Handle different types of fetch errors
      if (error.name === 'AbortError') {
        throw ErrorCreators.networkError(
          'Request timeout - API call took too long',
          error as Error,
          {
            component: 'LLMGameService',
            action: 'api_call',
            url,
            timeout: true
          }
        );
      }

      if (!navigator.onLine) {
        throw ErrorCreators.networkError(
          'No internet connection available',
          error as Error,
          {
            component: 'LLMGameService',
            action: 'api_call',
            url,
            offline: true
          }
        );
      }

      // Re-throw if it's already a structured error
      if (error.type && error.severity) {
        throw error;
      }

      // Otherwise create a generic network error
      throw ErrorCreators.networkError(
        'Network request failed',
        error as Error,
        {
          component: 'LLMGameService',
          action: 'api_call',
          url
        }
      );
    }
  }

  getSecretItem(): string {
    return this.secretItem;
  }
}