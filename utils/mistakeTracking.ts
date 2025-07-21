import { databases, ID } from '@/lib/appwrite';
import { Query } from 'react-native-appwrite';

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID;
const APPWRITE_MISTAKE_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_MISTAKE_COLLECTION_ID;

export interface MistakeData {
  userId: string;
  drillType: 'translation' | 'listening' | 'fillBlank' | 'sentenceBuilder' | 'matching';
  question: string;
  correctAnswer: string | string[];
  userAnswer?: string | string[];
  sourceToken: string;
  language: string;
}

/**
 * Save a mistake to the database
 * If the same mistake exists, increment the mistake count
 */
export async function saveMistake(mistakeData: MistakeData): Promise<void> {
  try {
    if (!APPWRITE_USER_DATABASE_ID || !APPWRITE_MISTAKE_COLLECTION_ID) {
      throw new Error('Missing required environment variables for mistake tracking');
    }

    // Check if this exact mistake already exists
    const existingMistakes = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_MISTAKE_COLLECTION_ID,
      [
        Query.equal('user_id', mistakeData.userId),
        Query.equal('source_token', mistakeData.sourceToken),
        Query.equal('drill_type', mistakeData.drillType),
        Query.equal('language', mistakeData.language),
        Query.limit(1)
      ]
    );

    const correctAnswerString = Array.isArray(mistakeData.correctAnswer) 
      ? mistakeData.correctAnswer.join(', ') 
      : mistakeData.correctAnswer;

    const userAnswerString = mistakeData.userAnswer
      ? Array.isArray(mistakeData.userAnswer)
        ? mistakeData.userAnswer.join(', ')
        : mistakeData.userAnswer
      : '';

    if (existingMistakes.documents.length > 0) {
      // Update existing mistake - increment count
      const existingMistake = existingMistakes.documents[0];
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_MISTAKE_COLLECTION_ID,
        existingMistake.$id,
        {
          mistake_count: (existingMistake.mistake_count || 1) + 1,
          user_answer: userAnswerString,
        }
      );
      console.log(`📝 [MISTAKE] Updated existing mistake for ${mistakeData.sourceToken} (count: ${(existingMistake.mistake_count || 1) + 1})`);
    } else {
      // Create new mistake entry
      await databases.createDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_MISTAKE_COLLECTION_ID,
        ID.unique(),
        {
          user_id: mistakeData.userId,
          drill_type: mistakeData.drillType,
          question: mistakeData.question,
          correct_answer: correctAnswerString,
          user_answer: userAnswerString,
          source_token: mistakeData.sourceToken,
          language: mistakeData.language,
          mistake_count: 1
        }
      );
      console.log(`📝 [MISTAKE] Saved new mistake for ${mistakeData.sourceToken}`);
    }
  } catch (error) {
    console.error('❌ [MISTAKE] Failed to save mistake:', error);
    // Don't throw error to avoid disrupting drill flow
  }
}

/**
 * Delete a mistake when user practices it successfully
 */
export async function deleteMistake(userId: string, sourceToken: string, drillType: string, language: string): Promise<void> {
  try {
    if (!APPWRITE_USER_DATABASE_ID || !APPWRITE_MISTAKE_COLLECTION_ID) {
      throw new Error('Missing required environment variables for mistake tracking');
    }

    const mistakes = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_MISTAKE_COLLECTION_ID,
      [
        Query.equal('user_id', userId),
        Query.equal('source_token', sourceToken),
        Query.equal('drill_type', drillType),
        Query.equal('language', language)
      ]
    );

    for (const mistake of mistakes.documents) {
      await databases.deleteDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_MISTAKE_COLLECTION_ID,
        mistake.$id
      );
    }

    console.log(`🗑️ [MISTAKE] Deleted resolved mistake for ${sourceToken}`);
  } catch (error) {
    console.error('❌ [MISTAKE] Failed to delete mistake:', error);
  }
}

/**
 * Get user's mistakes for a specific language
 */
export async function getUserMistakes(userId: string, language: string, limit = 50) {
  try {
    if (!APPWRITE_USER_DATABASE_ID || !APPWRITE_MISTAKE_COLLECTION_ID) {
      throw new Error('Missing required environment variables for mistake tracking');
    }

    const response = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_MISTAKE_COLLECTION_ID,
      [
        Query.equal('user_id', userId),
        Query.equal('language', language),
        Query.orderDesc('$createdAt'),
        Query.limit(limit)
      ]
    );

    return response.documents;
  } catch (error) {
    console.error('❌ [MISTAKE] Failed to get user mistakes:', error);
    return [];
  }
}

/**
 * Get mistake statistics for a user
 */
export async function getMistakeStats(userId: string, language: string) {
  try {
    if (!APPWRITE_USER_DATABASE_ID || !APPWRITE_MISTAKE_COLLECTION_ID) {
      throw new Error('Missing required environment variables for mistake tracking');
    }

    const response = await databases.listDocuments(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_MISTAKE_COLLECTION_ID,
      [
        Query.equal('user_id', userId),
        Query.equal('language', language),
        Query.limit(1000)
      ]
    );

    const totalMistakes = response.total;

    return {
      totalMistakes
    };
  } catch (error) {
    console.error('❌ [MISTAKE] Failed to get mistake stats:', error);
    return {
      totalMistakes: 0
    };
  }
}