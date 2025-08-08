export interface RetryOptions {
  maxAttempts?: number;
  delay?: number;
  backoff?: boolean;
  onRetry?: (attempt: number, error: any) => void;
  userMessage?: string; // User-friendly message to show during retries
}

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    delay = 1000,
    backoff = true,
    onRetry,
    userMessage
  } = options;

  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      if (attempt === maxAttempts) {
        throw error;
      }

      const currentDelay = backoff ? delay * Math.pow(2, attempt - 1) : delay;
      
      if (onRetry) {
        onRetry(attempt, error);
      }

      if (userMessage && attempt === 1) {
        // console.log(`🔄 [RETRY] ${userMessage} (attempt ${attempt}/${maxAttempts})`);
      }
      
      // console.log(`🔄 [RETRY] Attempt ${attempt}/${maxAttempts} failed, retrying in ${currentDelay}ms:`, error);
      
      await new Promise(resolve => setTimeout(resolve, currentDelay));
    }
  }

  throw lastError;
}

export const retryConfig = {
  translation: {
    maxAttempts: 3,
    delay: 1000,
    backoff: true,
    userMessage: 'Translating message...',
    onRetry: (attempt: number, error: any) => {
      // console.log(`🌍 [TRANSLATION RETRY] Attempt ${attempt} failed:`, error);
    }
  },
  tts: {
    maxAttempts: 3,
    delay: 1500,
    backoff: true,
    userMessage: 'Generating audio...',
    onRetry: (attempt: number, error: any) => {
      // console.log(`🎵 [TTS RETRY] Attempt ${attempt} failed:`, error);
    }
  },
  ai: {
    maxAttempts: 3,
    delay: 2000,
    backoff: true,
    userMessage: 'Generating AI response...',
    onRetry: (attempt: number, error: any) => {
      // console.log(`🤖 [AI RETRY] Attempt ${attempt} failed:`, error);
    }
  },
  database: {
    maxAttempts: 3,
    delay: 1000,
    backoff: true,
    userMessage: 'Saving message...',
    onRetry: (attempt: number, error: any) => {
      // console.log(`💾 [DATABASE RETRY] Attempt ${attempt} failed:`, error);
    }
  }
};

// Helper function to check if an error is retryable
export function isRetryableError(error: any): boolean {
  if (!error) return false;
  
  // Network errors
  if (error.code === 'NETWORK_ERROR' || error.message?.includes('Network')) {
    return true;
  }
  
  // HTTP status codes that are retryable
  if (error.status) {
    const retryableStatusCodes = [408, 429, 500, 502, 503, 504];
    return retryableStatusCodes.includes(error.status);
  }
  
  // Appwrite specific errors
  if (error.code) {
    const retryableAppwriteCodes = [500, 503, 504];
    return retryableAppwriteCodes.includes(error.code);
  }
  
  return false;
}

// Enhanced retry function that only retries retryable errors
export async function withSmartRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions = {}
): Promise<T> {
  const {
    maxAttempts = 3,
    delay = 1000,
    backoff = true,
    onRetry,
    userMessage
  } = options;

  let lastError: any;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      
      // Don't retry if it's not a retryable error
      if (!isRetryableError(error)) {
        // console.log('❌ [RETRY] Error is not retryable, failing immediately:', error);
        throw error;
      }
      
      if (attempt === maxAttempts) {
        throw error;
      }

      const currentDelay = backoff ? delay * Math.pow(2, attempt - 1) : delay;
      
      if (onRetry) {
        onRetry(attempt, error);
      }

      if (userMessage && attempt === 1) {
        // console.log(`🔄 [SMART RETRY] ${userMessage} (attempt ${attempt}/${maxAttempts})`);
      }
      
      // console.log(`🔄 [SMART RETRY] Attempt ${attempt}/${maxAttempts} failed, retrying in ${currentDelay}ms:`, error);
      
      await new Promise(resolve => setTimeout(resolve, currentDelay));
    }
  }

  throw lastError;
} 