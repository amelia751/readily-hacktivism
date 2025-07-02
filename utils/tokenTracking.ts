import { account, databases } from '@/lib/appwrite';
import { QueryClient } from '@tanstack/react-query';

const APPWRITE_USER_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_USER_DATABASE_ID!;
const APPWRITE_TOKEN_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_TOKEN_COLLECTION_ID!;

// Global query client for caching - will be initialized from components that use React Query
let globalQueryClient: QueryClient | null = null;

// Function to set the query client from React components
export const setTokenTrackingQueryClient = (queryClient: QueryClient) => {
  globalQueryClient = queryClient;
};

// Helper to check if we have access to query client
const hasQueryClient = (): boolean => {
  return globalQueryClient !== null;
};

// Types for token data
export interface TokenData {
  text: string;
  first_encountered: string;
  last_clicked: string;
  click_count: number;
}

export interface CalculatedTokenData extends TokenData {
  days_without_click: number;
  total_days_learning: number;
  mastery_score: number;
  status: 'new' | 'learning' | 'mastered';
}

// Helper function to find token data in array
const findTokenData = (tokensArray: string[], targetToken: string): TokenData | null => {
  const found = tokensArray.find(item => item.startsWith(`${targetToken}:`));
  if (!found) return null;
  
  try {
    return JSON.parse(found.substring(targetToken.length + 1));
  } catch (error) {
    console.error('Failed to parse token data:', error);
    return null;
  }
};

// Helper function to update token in array
const updateTokenInArray = (tokensArray: string[], tokenText: string, newData: TokenData): string[] => {
  const tokenString = `${tokenText}:${JSON.stringify(newData)}`;
  const existingIndex = tokensArray.findIndex(item => item.startsWith(`${tokenText}:`));
  
  if (existingIndex >= 0) {
    const updated = [...tokensArray];
    updated[existingIndex] = tokenString;
    return updated;
  } else {
    return [...tokensArray, tokenString];
  }
};

// Calculate dynamic token statistics
export const calculateTokenStats = (tokenData: TokenData): CalculatedTokenData => {
  const now = new Date();
  const lastClicked = new Date(tokenData.last_clicked);
  const firstEncountered = new Date(tokenData.first_encountered);
  
  // Calculate days without clicking
  const daysWithoutClick = Math.floor((now.getTime() - lastClicked.getTime()) / (1000 * 60 * 60 * 24));
  const totalDaysLearning = Math.floor((now.getTime() - firstEncountered.getTime()) / (1000 * 60 * 60 * 24));
  
  // Calculate mastery score (0-100)
  const masteryScore = calculateMasteryScore({
    clickCount: tokenData.click_count,
    daysWithoutClick,
    totalDaysLearning
  });
  
  // Determine status
  const status = determineTokenStatus({
    clickCount: tokenData.click_count,
    daysWithoutClick,
    masteryScore
  });
  
  return {
    ...tokenData,
    days_without_click: daysWithoutClick,
    total_days_learning: totalDaysLearning,
    mastery_score: masteryScore,
    status
  };
};

// Mastery score algorithm
const calculateMasteryScore = ({ 
  clickCount, 
  daysWithoutClick, 
  totalDaysLearning 
}: {
  clickCount: number;
  daysWithoutClick: number;
  totalDaysLearning: number;
}): number => {
  let score = 0;
  
  // Base score from click frequency (fewer clicks = higher mastery potential)
  if (clickCount <= 2) score += 40;
  else if (clickCount <= 5) score += 30;
  else if (clickCount <= 10) score += 20;
  else score += 10;
  
  // Days without clicking (more days = higher mastery)
  if (daysWithoutClick >= 14) score += 40;
  else if (daysWithoutClick >= 7) score += 30;
  else if (daysWithoutClick >= 3) score += 20;
  else if (daysWithoutClick >= 1) score += 10;
  else score += 0; // Recently clicked
  
  // Time learning bonus (longer exposure = potential mastery)
  if (totalDaysLearning >= 30) score += 20;
  else if (totalDaysLearning >= 14) score += 15;
  else if (totalDaysLearning >= 7) score += 10;
  else if (totalDaysLearning >= 3) score += 5;
  
  return Math.min(100, Math.max(0, score));
};

// Determine token status based on calculated metrics
const determineTokenStatus = ({ 
  clickCount, 
  daysWithoutClick, 
  masteryScore 
}: {
  clickCount: number;
  daysWithoutClick: number;
  masteryScore: number;
}): 'new' | 'learning' | 'mastered' => {
  if (clickCount === 0) return 'new';
  
  // Mastered criteria: reduced requirements for easier mastery
  if (masteryScore >= 60 && daysWithoutClick >= 3) return 'mastered';
  
  // If recently clicked again after being potentially mastered, back to learning
  if (daysWithoutClick === 0 && clickCount > 1) return 'learning';
  
  return 'learning';
};

// Generate document ID for user-language combination
const generateDocumentId = (userId: string, languageCode: string): string => {
  return `${userId}_${languageCode}`;
};

// Get user's token document for a specific language
export const getUserTokenDocument = async (userId: string, languageCode: string) => {
  const documentId = generateDocumentId(userId, languageCode);
  
  try {
    const doc = await databases.getDocument(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_TOKEN_COLLECTION_ID,
      documentId
    );
    return doc;
  } catch (error: any) {
    // Check if it's a "document not found" error
    if (error?.code === 404 || error?.message?.includes('not found')) {
      // Document doesn't exist, create it
      try {
        const newDoc = await databases.createDocument(
          APPWRITE_USER_DATABASE_ID,
          APPWRITE_TOKEN_COLLECTION_ID,
          documentId,
          {
            id: userId,
            language: languageCode,
            tokens: []
          }
        );
        return newDoc;
      } catch (createError: any) {
        // If document already exists (race condition), try to get it again
        if (createError?.message?.includes('already exists')) {
          try {
            const doc = await databases.getDocument(
              APPWRITE_USER_DATABASE_ID,
              APPWRITE_TOKEN_COLLECTION_ID,
              documentId
            );
            return doc;
          } catch (getError) {
            console.error('Failed to get existing document after creation conflict:', getError);
            throw getError;
          }
        }
        console.error('Failed to create user token document:', createError);
        throw createError;
      }
    } else {
      // Some other error occurred
      console.error('Failed to get token data:', error);
      throw error;
    }
  }
};

// Get all tokens for a user in a specific language with calculated stats
export const getUserTokens = async (userId: string, languageCode: string): Promise<CalculatedTokenData[]> => {
  try {
    const doc = await getUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    return tokens.map((tokenString: string) => {
      try {
        const [tokenText, dataJson] = tokenString.split(':', 2);
        
        // Check if we have valid JSON data
        if (!dataJson) {
          console.warn(`Invalid token format: ${tokenString}`);
          // Create default token data for malformed entries
          return calculateTokenStats({
            text: tokenText || tokenString,
            first_encountered: new Date().toISOString(),
            last_clicked: new Date().toISOString(),
            click_count: 1
          });
        }
        
        let rawData;
        try {
          rawData = JSON.parse(dataJson);
        } catch (jsonError) {
          console.warn(`Invalid JSON in token data: ${dataJson}`, jsonError);
          // Try to fix common JSON issues
          const fixedJson = dataJson
            .replace(/'/g, '"')  // Replace single quotes with double quotes
            .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":'); // Add quotes around unquoted keys
          
          try {
            rawData = JSON.parse(fixedJson);
          } catch (fixError) {
            throw jsonError; // Throw original error if fix doesn't work
          }
        }
        
        return calculateTokenStats({
          text: tokenText,
          ...rawData
        });
      } catch (parseError) {
        console.warn(`Failed to parse token: ${tokenString}`, parseError);
        // Create default token data for unparseable entries
        return calculateTokenStats({
          text: tokenString.split(':')[0] || tokenString,
          first_encountered: new Date().toISOString(),
          last_clicked: new Date().toISOString(),
          click_count: 1
        });
      }
    }).filter(Boolean); // Remove any null/undefined entries
  } catch (error) {
    console.error('Failed to get user tokens:', error);
    return [];
  }
};

// Get specific token data with calculated stats
export const getTokenData = async (
  userId: string, 
  languageCode: string, 
  tokenText: string
): Promise<CalculatedTokenData | null> => {
  try {
    const doc = await getUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    const rawData = findTokenData(tokens, tokenText);
    if (!rawData) return null;
    
    return calculateTokenStats({
      ...rawData,
      text: tokenText
    });
  } catch (error) {
    console.error('Failed to get token data:', error);
    return null;
  }
};

// Handle when user clicks on a token (learning event)
export const handleTokenClick = async (
  userId: string,
  languageCode: string,
  tokenText: string
): Promise<CalculatedTokenData> => {
  try {
    const doc = await getUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    // Find existing token data or create new
    const existingData = findTokenData(tokens, tokenText);
    const now = new Date().toISOString();
    
    const updatedData: TokenData = existingData 
      ? {
          ...existingData,
          last_clicked: now,
          click_count: existingData.click_count + 1
        }
      : {
          text: tokenText,
          first_encountered: now,
          last_clicked: now,
          click_count: 1
        };
    
    // Update tokens array
    const updatedTokens = updateTokenInArray(tokens, tokenText, updatedData);
    
    // Update document
    const documentId = generateDocumentId(userId, languageCode);
    await databases.updateDocument(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_TOKEN_COLLECTION_ID,
      documentId,
      { tokens: updatedTokens }
    );
    
    return calculateTokenStats(updatedData);
  } catch (error) {
    console.error('Failed to handle token click:', error);
    throw error;
  }
};

// Get vocabulary learning statistics
export const getVocabularyStats = async (userId: string, languageCode: string) => {
  try {
    const tokens = await getUserTokens(userId, languageCode);
    
    const stats = {
      total: tokens.length,
      new: tokens.filter(t => t.status === 'new').length,
      learning: tokens.filter(t => t.status === 'learning').length,
      mastered: tokens.filter(t => t.status === 'mastered').length,
      averageMasteryScore: tokens.length > 0 
        ? Math.round(tokens.reduce((sum, t) => sum + t.mastery_score, 0) / tokens.length)
        : 0
    };
    
    return stats;
  } catch (error) {
    console.error('Failed to get vocabulary stats:', error);
    return { total: 0, new: 0, learning: 0, mastered: 0, averageMasteryScore: 0 };
  }
};

// Delete a specific token from the database (make it untracked again)
export const deleteTokenFromDatabase = async (
  userId: string,
  languageCode: string,
  tokenText: string
): Promise<void> => {
  try {
    const doc = await getUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    // Filter out the token we want to delete
    const updatedTokens = tokens.filter((tokenString: string) => 
      !tokenString.startsWith(`${tokenText}:`)
    );
    
    // Update document with the filtered tokens
    const documentId = generateDocumentId(userId, languageCode);
    await databases.updateDocument(
      APPWRITE_USER_DATABASE_ID,
      APPWRITE_TOKEN_COLLECTION_ID,
      documentId,
      { tokens: updatedTokens }
    );
    
    console.log(`Token "${tokenText}" deleted from tracking database`);
  } catch (error) {
    console.error('Failed to delete token from database:', error);
    throw error;
  }
};

// Helper function to get current user ID
export const getCurrentUserId = async (): Promise<string> => {
  try {
    const user = await account.get();
    return user.$id;
  } catch (error) {
    console.error('Failed to get current user:', error);
    throw new Error('User not authenticated');
  }
};

// ============================================================================
// CACHED VERSIONS - These use TanStack Query when available for better performance
// ============================================================================

// Type for cache-aware query client
type CacheQueryClient = {
  getQueryData: (key: any[]) => any;
  setQueryData: (key: any[], data: any) => void;
  invalidateQueries: (options: { queryKey: any[] }) => void;
};

// Global query client reference - set by smartToken or other components
let cacheQueryClient: CacheQueryClient | null = null;

export const setCacheQueryClient = (queryClient: CacheQueryClient) => {
  cacheQueryClient = queryClient;
};

// Cached version of getUserTokenDocument
export const getCachedUserTokenDocument = async (userId: string, languageCode: string) => {
  if (cacheQueryClient) {
    // Try to get from cache first
    const cacheKey = ['userTokenDocument', userId, languageCode];
    const cached = cacheQueryClient.getQueryData(cacheKey);
    
    if (cached) {
      console.log('🚀 [CACHE] Token document loaded from cache');
      return cached;
    }
  }
  
  // Fallback to direct database call
  console.log('💾 [DB] Loading token document from database');
  return await getUserTokenDocument(userId, languageCode);
};

// Cached version of getTokenData - this is the main function smartToken uses
export const getCachedTokenData = async (
  userId: string, 
  languageCode: string, 
  tokenText: string
): Promise<CalculatedTokenData | null> => {
  try {
    // Use cached document if available
    const doc = await getCachedUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    const rawData = findTokenData(tokens, tokenText);
    if (!rawData) return null;
    
    return calculateTokenStats({
      ...rawData,
      text: tokenText
    });
  } catch (error) {
    console.error('Failed to get cached token data:', error);
    // Fallback to original function
    return await getTokenData(userId, languageCode, tokenText);
  }
};

// Cached version of handleTokenClick with optimistic updates
export const handleCachedTokenClick = async (
  userId: string,
  languageCode: string,
  tokenText: string
): Promise<CalculatedTokenData> => {
  try {
    // Update cache optimistically if query client is available
    if (cacheQueryClient) {
      const cacheKey = ['userTokenDocument', userId, languageCode];
      const cachedDoc = cacheQueryClient.getQueryData(cacheKey);
      
      if (cachedDoc) {
        const tokens = cachedDoc.tokens || [];
        const existingData = findTokenData(tokens, tokenText);
        const now = new Date().toISOString();
        
        const updatedData: TokenData = existingData 
          ? {
              ...existingData,
              last_clicked: now,
              click_count: existingData.click_count + 1
            }
          : {
              text: tokenText,
              first_encountered: now,
              last_clicked: now,
              click_count: 1
            };
        
        // Update cache optimistically
        const updatedTokens = updateTokenInArray(tokens, tokenText, updatedData);
        const updatedDoc = { ...cachedDoc, tokens: updatedTokens };
        cacheQueryClient.setQueryData(cacheKey, updatedDoc);
        
        console.log('⚡ [CACHE] Token click updated optimistically');
        
        // Perform actual database update in background
        handleTokenClick(userId, languageCode, tokenText).catch(error => {
          console.error('Background token click failed:', error);
          // Could revert optimistic update here if needed
        });
        
        return calculateTokenStats(updatedData);
      }
    }
    
    // Fallback to original function if no cache
    console.log('💾 [DB] Handling token click with database');
    return await handleTokenClick(userId, languageCode, tokenText);
  } catch (error) {
    console.error('Failed to handle cached token click:', error);
    // Always fallback to original function
    return await handleTokenClick(userId, languageCode, tokenText);
  }
};

// Cached version of getUserTokens
export const getCachedUserTokens = async (userId: string, languageCode: string): Promise<CalculatedTokenData[]> => {
  try {
    // Use cached document if available
    const doc = await getCachedUserTokenDocument(userId, languageCode);
    const tokens = doc.tokens || [];
    
    return tokens.map((tokenString: string) => {
      try {
        const [tokenText, dataJson] = tokenString.split(':', 2);
        
        if (!dataJson) {
          return calculateTokenStats({
            text: tokenText || tokenString,
            first_encountered: new Date().toISOString(),
            last_clicked: new Date().toISOString(),
            click_count: 1
          });
        }
        
        let rawData;
        try {
          rawData = JSON.parse(dataJson);
        } catch (jsonError) {
          const fixedJson = dataJson
            .replace(/'/g, '"')
            .replace(/([{,]\s*)([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g, '$1"$2":');
          
          try {
            rawData = JSON.parse(fixedJson);
          } catch (fixError) {
            throw jsonError;
          }
        }
        
        return calculateTokenStats({
          text: tokenText,
          ...rawData
        });
      } catch (parseError) {
        return calculateTokenStats({
          text: tokenString.split(':')[0] || tokenString,
          first_encountered: new Date().toISOString(),
          last_clicked: new Date().toISOString(),
          click_count: 1
        });
      }
    }).filter(Boolean);
  } catch (error) {
    console.error('Failed to get cached user tokens:', error);
    // Fallback to original function
    return await getUserTokens(userId, languageCode);
  }
};

// Cached version of deleteTokenFromDatabase
export const deleteCachedTokenFromDatabase = async (
  userId: string,
  languageCode: string,
  tokenText: string
): Promise<void> => {
  try {
    // Update cache immediately if available
    if (cacheQueryClient) {
      const cacheKey = ['userTokenDocument', userId, languageCode];
      const cachedDoc = cacheQueryClient.getQueryData(cacheKey);
      
      if (cachedDoc) {
        const tokens = cachedDoc.tokens || [];
        const updatedTokens = tokens.filter((tokenString: string) => 
          !tokenString.startsWith(`${tokenText}:`)
        );
        
        const updatedDoc = { ...cachedDoc, tokens: updatedTokens };
        cacheQueryClient.setQueryData(cacheKey, updatedDoc);
        
        // Invalidate related caches
        cacheQueryClient.invalidateQueries({ queryKey: ['userTokens', userId, languageCode] });
        cacheQueryClient.invalidateQueries({ queryKey: ['vocabularyStats', userId, languageCode] });
        
        console.log('🗑️ [CACHE] Token deleted from cache');
      }
    }
    
    // Perform actual database deletion
    await deleteTokenFromDatabase(userId, languageCode, tokenText);
    console.log(`✅ [DB] Token "${tokenText}" deleted from database`);
  } catch (error) {
    console.error('Failed to delete cached token:', error);
    throw error;
  }
}; 