import { APPWRITE_TOKEN_COLLECTION_ID, APPWRITE_USER_DATABASE_ID, databases } from '@/lib/appwrite';

// Drill assessment types based on user performance
export type DrillAssessmentType = 'perfect' | 'good' | 'struggled' | 'failed';

export interface DrillPerformanceData {
  isCorrect: boolean;
  responseTime: number;        // milliseconds
  attemptsBeforeCorrect: number;
  drillType: string;          // 'listening', 'translation', etc.
  sourceToken: string;        // the word this drill was based on
}

// Assessment scoring similar to flashcard system but more nuanced
const DRILL_SCORE_IMPACTS = {
  perfect: {
    click_count: -2,     // Better than flashcard "easy" - significant progress
    days_penalty: -3     // Can wait longer before next review
  },
  good: {
    click_count: -1,     // Same as flashcard "easy" - normal progress
    days_penalty: -1     // Slightly longer interval
  },
  struggled: {
    click_count: +1,     // Same as flashcard "good" - needs more practice
    days_penalty: 0      // Keep normal schedule
  },
  failed: {
    click_count: +3,     // Same as flashcard "again" - struggling
    days_penalty: 2      // Show again soon
  }
};

/**
 * Analyzes drill performance and determines assessment type
 */
export function analyzeDrillPerformance(performance: DrillPerformanceData): DrillAssessmentType {
  const { isCorrect, responseTime, attemptsBeforeCorrect, drillType } = performance;
  
  if (!isCorrect) {
    return 'failed';
  }
  
  // Adjust time thresholds based on drill type
  // Matching drills need more time since they involve multiple pairs
  const isMatchingDrill = drillType === 'matching';
  const perfectThreshold = isMatchingDrill ? 20000 : 10000;  // 20s for matching, 10s for others
  const goodThreshold = isMatchingDrill ? 40000 : 20000;     // 40s for matching, 20s for others
  const struggledThreshold = isMatchingDrill ? 60000 : 30000; // 60s for matching, 30s for others
  
  // Perfect: Got it right on first try and quickly
  if (attemptsBeforeCorrect === 1 && responseTime < perfectThreshold) {
    return 'perfect';
  }
  
  // Good: Got it right on first try within reasonable time
  if (attemptsBeforeCorrect === 1 && responseTime < goodThreshold) {
    return 'good';
  }
  
  // Struggled: Took too long OR needed multiple attempts
  if (responseTime > struggledThreshold || attemptsBeforeCorrect > 1) {
    return 'struggled';
  }
  
  // Default to good for anything in between
  return 'good';
}

/**
 * Updates the user's token tracking based on drill performance
 * This integrates seamlessly with the existing token system
 */
export async function updateTokenFromDrillAssessment(
  userId: string,
  languageCode: string,
  performance: DrillPerformanceData
): Promise<void> {
  try {
    console.log(`🎯 [DRILL ASSESSMENT] Processing drill performance for token: ${performance.sourceToken}`);
    
    // Analyze performance to get assessment type
    const assessmentType = analyzeDrillPerformance(performance);
    console.log(`📊 [DRILL ASSESSMENT] Assessment type: ${assessmentType}`);
    
    // Get the impact on token tracking
    const impact = DRILL_SCORE_IMPACTS[assessmentType];
    console.log(`⚡ [DRILL ASSESSMENT] Token impact:`, impact);
    
    // Get the user's token document
    const documentId = `${userId}_${languageCode}`;
    const tokenDoc = await databases.getDocument(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_TOKEN_COLLECTION_ID,
      documentId
    );
    
    const tokensArray = tokenDoc.tokens || [];
    console.log(`📝 [DRILL ASSESSMENT] Found ${tokensArray.length} tokens in document`);
    
    // Find the specific token
    const tokenIndex = tokensArray.findIndex((tokenString: string) => {
      try {
        const colonIndex = tokenString.indexOf(':{');
        if (colonIndex === -1) return false;
        const text = tokenString.substring(0, colonIndex);
        return text === performance.sourceToken;
      } catch (error) {
        console.error('Error parsing token string:', error);
        return false;
      }
    });
    
    if (tokenIndex === -1) {
      console.log(`⚠️ [DRILL ASSESSMENT] Token ${performance.sourceToken} not found in user's collection`);
      return;
    }
    
    const tokenString = tokensArray[tokenIndex];
    const colonIndex = tokenString.indexOf(':{');
    const text = tokenString.substring(0, colonIndex);
    const dataJson = tokenString.substring(colonIndex + 1);
    
    // Parse existing token data
    const existingTokenData = dataJson ? JSON.parse(dataJson) : {
      first_encountered: new Date().toISOString(),
      last_clicked: new Date().toISOString(),
      click_count: 1
    };
    
    console.log(`📊 [DRILL ASSESSMENT] Current token data:`, existingTokenData);
    
    // Calculate new values based on drill assessment
    const adjustedDate = new Date();
    adjustedDate.setDate(adjustedDate.getDate() + impact.days_penalty);
    
    const newClickCount = Math.max(0, existingTokenData.click_count + impact.click_count);
    console.log(`🔄 [DRILL ASSESSMENT] New click count: ${existingTokenData.click_count} → ${newClickCount}`);
    
    // If click count reaches 0, the token is mastered - remove it
    if (newClickCount === 0) {
      console.log(`🎉 [DRILL ASSESSMENT] Token ${performance.sourceToken} reached mastery! Removing from collection.`);
      
      const updatedTokensArray = tokensArray.filter((_: string, index: number) => index !== tokenIndex);
      
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_TOKEN_COLLECTION_ID,
        documentId,
        { tokens: updatedTokensArray }
      );
      
      console.log(`✅ [DRILL ASSESSMENT] Mastered token removed. Collection size: ${tokensArray.length} → ${updatedTokensArray.length}`);
    } else {
      // Update the token with new data
      const newTokenData = {
        first_encountered: existingTokenData.first_encountered,
        last_clicked: adjustedDate.toISOString(),
        click_count: newClickCount
      };
      
      console.log(`📝 [DRILL ASSESSMENT] Updated token data:`, newTokenData);
      
      // Update the token in the array
      const updatedTokenString = `${text}:${JSON.stringify(newTokenData)}`;
      const updatedTokensArray = [...tokensArray];
      updatedTokensArray[tokenIndex] = updatedTokenString;
      
      await databases.updateDocument(
        APPWRITE_USER_DATABASE_ID,
        APPWRITE_TOKEN_COLLECTION_ID,
        documentId,
        { tokens: updatedTokensArray }
      );
      
      console.log(`✅ [DRILL ASSESSMENT] Token updated successfully`);
    }
    
    // Log performance analytics
    console.log(`📈 [DRILL ASSESSMENT] Performance summary:`, {
      token: performance.sourceToken,
      drillType: performance.drillType,
      assessment: assessmentType,
      responseTime: `${performance.responseTime}ms`,
      attempts: performance.attemptsBeforeCorrect,
      clickCountChange: impact.click_count,
      newClickCount: newClickCount,
      mastered: newClickCount === 0
    });
    
  } catch (error) {
    console.error('🚨 [DRILL ASSESSMENT] Failed to update token from drill assessment:', error);
    throw error;
  }
}

/**
 * Helper function to get user-friendly assessment description
 */
export function getAssessmentDescription(assessmentType: DrillAssessmentType): string {
  switch (assessmentType) {
    case 'perfect':
      return 'Perfect! You got it right quickly on the first try.';
    case 'good':
      return 'Good job! You got it right on the first try.';
    case 'struggled':
      return 'You got it right, but it took some effort. Keep practicing!';
    case 'failed':
      return 'Don\'t worry! This word needs more practice.';
    default:
      return 'Keep practicing!';
  }
}

/**
 * Calculate XP reward based on assessment type
 */
export function calculateDrillXP(assessmentType: DrillAssessmentType): number {
  switch (assessmentType) {
    case 'perfect': return 25;   // Higher reward for perfect performance
    case 'good': return 20;      // Good reward for correct answer
    case 'struggled': return 15; // Standard reward for eventual success
    case 'failed': return 5;     // Small consolation reward
    default: return 10;
  }
} 