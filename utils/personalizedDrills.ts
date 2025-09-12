import { getDictionaryEntries, getTranslationFromArray, getUsageEntry } from '@/lib/appwrite';
import { CalculatedTokenData, getUserTokens } from './tokenTracking';

export interface PersonalizedDrill {
  id: string;
  type: 'listening' | 'translation' | 'matching' | 'fillBlank' | 'sentenceBuilder';
  question: string;
  options?: string[];
  correctAnswer: string | string[];
  explanation?: string;
  sentence?: string;
  characterImage: any;
  pairs?: { left: string; right: string }[];
  leftItems?: string[]; // For matching exercises - shuffled left column
  rightItems?: string[]; // For matching exercises - shuffled right column
  blankIndex?: number;
  sourceToken: string; // The original token this drill is based on
  audioUrl?: string;
}

// Get random elements from array
const getRandomElements = <T>(array: T[], count: number): T[] => {
  const shuffled = [...array].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

// Generate listening drill based on user's token usage
export const generateListeningDrill = async (
  token: CalculatedTokenData,
  userId: string,
  languageCode: string,
  instructLanguage: string
): Promise<PersonalizedDrill | null> => {
  try {
    // Get dictionary entry for the token
    const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
    if (!dictEntries.length) return null;

    const entry = dictEntries[0];
    
    // Use the token's own audio (audioID) instead of usage sentence audio
    const tokenAudioId = entry.audioID;
    if (!tokenAudioId) {
      console.warn(`No audio available for token: ${token.text}`);
      return null; // Skip this drill if no audio is available
    }
    
    // Get other user tokens for distractors (case-insensitive)
    const allTokens = await getUserTokens(userId, languageCode);
    const otherTokens = allTokens.filter(t => t.text.toLowerCase() !== token.text.toLowerCase()).slice(0, 10);
    
    // Create distractors from similar sounding or related words
    const distractors = getRandomElements(otherTokens, 3).map(t => t.text);
    const options = [token.text, ...distractors].sort(() => 0.5 - Math.random());

    return {
      id: `listening_${token.text}_${Date.now()}`,
      type: 'listening',
      question: 'What do you hear?',
      options,
      correctAnswer: token.text,
      sentence: token.text, // Show just the token, not the full usage sentence
      characterImage: require('@/assets/practice/listening.png'),
      sourceToken: token.text,
      audioUrl: tokenAudioId // Use the token's specific audio
    };
  } catch (error) {
    console.error('Failed to generate listening drill:', error);
    return null;
  }
};

// Generate translation drill
export const generateTranslationDrill = async (
  token: CalculatedTokenData,
  userId: string,
  languageCode: string,
  instructLanguage: string
): Promise<PersonalizedDrill | null> => {
  try {
    const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
    if (!dictEntries.length) return null;

    const entry = dictEntries[0];
    
    // Get translation for current instruction language
    const correctTranslation = Array.isArray(entry.translations) 
      ? getTranslationFromArray(entry.translations, instructLanguage)
      : null;
    
    if (!correctTranslation) return null;

    // Get usage sentence tokens to exclude from distractors
    let usageTokens: string[] = [];
    try {
      const usageData = await getUsageEntry({ language: languageCode, sentence: entry.usage });
      if (usageData?.tokens) {
        usageTokens = JSON.parse(usageData.tokens);
      }
    } catch (e) {
      // Fallback: split by spaces if tokens parsing fails
      if (entry.usage) {
        usageTokens = entry.usage.split(' ');
      }
    }

    // Get other user tokens for distractors, excluding tokens from usage sentence (case-insensitive)
    const allTokens = await getUserTokens(userId, languageCode);
    const otherTokens = allTokens.filter(t => 
      t.text.toLowerCase() !== token.text.toLowerCase() && 
      !usageTokens.some(ut => ut.toLowerCase() === t.text.toLowerCase()) // Exclude tokens that appear in the usage sentence
    );
    
    // Generate distractors by getting translations of other tokens
    const distractors: string[] = [];
    for (const otherToken of getRandomElements(otherTokens, 8)) {
      try {
        const otherEntries = await getDictionaryEntries({ language: languageCode, term: otherToken.text });
        if (otherEntries.length > 0) {
          const otherTranslation = Array.isArray(otherEntries[0].translations)
            ? getTranslationFromArray(otherEntries[0].translations, instructLanguage)
            : null;
          if (otherTranslation && otherTranslation.toLowerCase() !== correctTranslation.toLowerCase()) {
            distractors.push(otherTranslation);
          }
        }
      } catch (e) {
        // Skip this distractor if there's an error
      }
    }

    // Ensure we have enough distractors (4 options total)
    while (distractors.length < 3) {
      distractors.push(`Random translation ${Math.floor(Math.random() * 1000)}`);
    }

    const options = [correctTranslation, ...distractors.slice(0, 3)].sort(() => 0.5 - Math.random());

    return {
      id: `translation_${token.text}_${Date.now()}`,
      type: 'translation',
      question: `What does "${token.text}" mean?`,
      options,
      correctAnswer: correctTranslation,
      // Remove sentence display - just use audio button since question already shows the token
      characterImage: require('@/assets/practice/translation.png'),
      sourceToken: token.text,
      audioUrl: entry.audioID // Add audio for pronunciation
    };
  } catch (error) {
    console.error('Failed to generate translation drill:', error);
    return null;
  }
};

// Generate sentence builder drill
export const generateSentenceBuilderDrill = async (
  token: CalculatedTokenData,
  userId: string,
  languageCode: string,
  instructLanguage: string
): Promise<PersonalizedDrill | null> => {
  try {
    const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
    if (!dictEntries.length) return null;

    const entry = dictEntries[0];
    
    // Get usage data with tokens
    const usageData = await getUsageEntry({ language: languageCode, sentence: entry.usage });
    if (!usageData) return null;

    let tokens: string[] = [];
    try {
      tokens = JSON.parse(usageData.tokens);
    } catch (e) {
      // Fallback: split by spaces
      tokens = entry.usage.split(' ');
    }

    // Get the translated sentence for the question
    let translatedSentence = 'Build the sentence';
    if (usageData.translations && Array.isArray(usageData.translations)) {
      translatedSentence = getTranslationFromArray(usageData.translations, instructLanguage) || translatedSentence;
    }

    // Get other user tokens for additional word bank options (case-insensitive)
    const allTokens = await getUserTokens(userId, languageCode);
    const otherTokens = allTokens.filter(t => t.text.toLowerCase() !== token.text.toLowerCase());
    const additionalWords = getRandomElements(otherTokens, 4).map(t => t.text);

    // Create word bank with correct tokens + distractors
    const wordBank = [...tokens, ...additionalWords].sort(() => 0.5 - Math.random());

    return {
      id: `sentenceBuilder_${token.text}_${Date.now()}`,
      type: 'sentenceBuilder',
      question: translatedSentence, // Use the translated sentence as the question
      options: wordBank,
      correctAnswer: tokens,
      sentence: entry.usage,
      characterImage: require('@/assets/practice/sentenceBuilder.png'),
      sourceToken: token.text,
      audioUrl: usageData.audio // Use the audio field, not audioID
    };
  } catch (error) {
    console.error('Failed to generate sentence builder drill:', error);
    return null;
  }
};

// Generate matching drill
export const generateMatchingDrill = async (
  tokens: CalculatedTokenData[],
  userId: string,
  languageCode: string,
  instructLanguage: string
): Promise<PersonalizedDrill | null> => {
  try {
    const pairs: { left: string; right: string }[] = [];
    
    // Take up to 4 tokens for matching pairs
    const selectedTokens = tokens.slice(0, 4);
    
    for (const token of selectedTokens) {
      const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
      if (dictEntries.length > 0) {
        const entry = dictEntries[0];
        
        const translation = Array.isArray(entry.translations)
          ? getTranslationFromArray(entry.translations, instructLanguage)
          : null;
        
        if (translation) {
          pairs.push({
            left: token.text,
            right: translation
          });
        }
      }
    }

    if (pairs.length < 2) return null;

    // Create shuffled arrays for display
    const leftItems = pairs.map(p => p.left).sort(() => 0.5 - Math.random());
    const rightItems = pairs.map(p => p.right).sort(() => 0.5 - Math.random());

    return {
      id: `matching_${Date.now()}`,
      type: 'matching',
      question: 'Tap the matching pairs',
      pairs, // Keep original pairs for matching logic
      leftItems, // Shuffled left items for display
      rightItems, // Shuffled right items for display
      correctAnswer: 'pairs',
      characterImage: require('@/assets/practice/matching.png'),
      sourceToken: selectedTokens[0].text
    };
  } catch (error) {
    console.error('Failed to generate matching drill:', error);
    return null;
  }
};

// Generate fill blank drill
export const generateFillBlankDrill = async (
  token: CalculatedTokenData,
  userId: string,
  languageCode: string,
  instructLanguage: string
): Promise<PersonalizedDrill | null> => {
  try {
    const dictEntries = await getDictionaryEntries({ language: languageCode, term: token.text });
    if (!dictEntries.length) return null;

    const entry = dictEntries[0];
    
    // Get usage data with tokens
    const usageData = await getUsageEntry({ language: languageCode, sentence: entry.usage });
    if (!usageData) return null;

    let tokens: string[] = [];
    try {
      tokens = JSON.parse(usageData.tokens);
    } catch (e) {
      tokens = entry.usage.split(' ');
    }

    // Find the index of the target token in the sentence
    const targetIndex = tokens.findIndex(t => t.includes(token.text) || token.text.includes(t));
    if (targetIndex === -1) return null;

    // Create sentence with blank
    const sentenceWithBlank = tokens.map((t, i) => i === targetIndex ? '___' : t).join(' ');

    // Get other user tokens and extract words from their usage sentences for more diverse distractors (case-insensitive)
    const allTokens = await getUserTokens(userId, languageCode);
    const otherTokens = allTokens.filter(t => t.text.toLowerCase() !== token.text.toLowerCase());
    const distractors: string[] = [];

    // Get words from other usage sentences to make it more challenging
    for (const otherToken of getRandomElements(otherTokens, 6)) {
      try {
        const otherEntries = await getDictionaryEntries({ language: languageCode, term: otherToken.text });
        if (otherEntries.length > 0) {
          const otherUsageData = await getUsageEntry({ language: languageCode, sentence: otherEntries[0].usage });
          if (otherUsageData) {
            let otherUsageTokens: string[] = [];
            try {
              otherUsageTokens = JSON.parse(otherUsageData.tokens);
            } catch (e) {
              otherUsageTokens = otherEntries[0].usage.split(' ');
            }
            
            // Add random words from other usage sentences as distractors (case-insensitive)
            const randomWords = getRandomElements(otherUsageTokens, 2).filter(word => 
              word.toLowerCase() !== tokens[targetIndex].toLowerCase() && word.length > 1 && !word.includes('___')
            );
            distractors.push(...randomWords);
          }
        }
      } catch (e) {
        // Skip this distractor if there's an error
      }
    }

    // Also add some direct token distractors as fallback
    const directTokenDistractors = getRandomElements(otherTokens, 3).map(t => t.text);
    distractors.push(...directTokenDistractors);

    // Remove duplicates and filter out the correct answer (case-insensitive)
    const uniqueDistractors = [...new Set(distractors)].filter(d => d.toLowerCase() !== tokens[targetIndex].toLowerCase());

    // Ensure we have enough distractors (4 options total)
    while (uniqueDistractors.length < 3) {
      uniqueDistractors.push(`Option ${Math.floor(Math.random() * 1000)}`);
    }

    const options = [tokens[targetIndex], ...uniqueDistractors.slice(0, 3)].sort(() => 0.5 - Math.random());

    return {
      id: `fillBlank_${token.text}_${Date.now()}`,
      type: 'fillBlank',
      question: 'Complete the sentence',
      sentence: sentenceWithBlank,
      options,
      correctAnswer: tokens[targetIndex],
      blankIndex: targetIndex,
      characterImage: require('@/assets/practice/fillBlank.png'),
      sourceToken: token.text
    };
  } catch (error) {
    console.error('Failed to generate fill blank drill:', error);
    return null;
  }
};

// Main function to generate personalized drills for a user
export const generatePersonalizedDrills = async (
  userId: string,
  languageCode: string,
  instructLanguage: string,
  drillCount: number = 10
): Promise<PersonalizedDrill[]> => {
  try {
    // Get user's tokens, prioritizing learning tokens
    const allTokens = await getUserTokens(userId, languageCode);
    
    // Filter and prioritize tokens
    const learningTokens = allTokens.filter(t => t.status === 'learning');
    const newTokens = allTokens.filter(t => t.status === 'new');
    const masteredTokens = allTokens.filter(t => t.status === 'mastered');
    
    // Prioritize learning tokens, then new, then mastered
    const prioritizedTokens = [...learningTokens, ...newTokens, ...masteredTokens];
    
    if (prioritizedTokens.length === 0) {
      console.log('No tokens found for user, cannot generate personalized drills');
      return [];
    }

    // Shuffle the prioritized tokens to avoid predictable order
    const shuffledTokens = [...prioritizedTokens].sort(() => 0.5 - Math.random());
    console.log(`🔀 [DRILL GENERATION] Shuffled ${shuffledTokens.length} tokens for variety`);

    const drills: PersonalizedDrill[] = [];
    const drillTypes: Array<'listening' | 'translation' | 'fillBlank' | 'sentenceBuilder'> = [
      'listening', 'translation', 'fillBlank', 'sentenceBuilder'
    ];

    // Create a shuffled pool of drill types for balanced variety
    const createShuffledDrillPool = (count: number): string[] => {
      const pool: string[] = [];
      const typesPerCycle = drillTypes.length;
      
      // Fill pool with complete cycles of all drill types
      for (let cycle = 0; cycle < Math.ceil(count / typesPerCycle); cycle++) {
        const shuffledTypes = [...drillTypes].sort(() => 0.5 - Math.random());
        pool.push(...shuffledTypes);
      }
      
      // Shuffle the entire pool and trim to exact count needed
      return pool.sort(() => 0.5 - Math.random()).slice(0, count);
    };

    // Generate individual drills with smart randomized distribution
    const drillPool = createShuffledDrillPool(Math.min(drillCount - 1, shuffledTokens.length));
    
    for (let i = 0; i < Math.min(drillCount - 1, shuffledTokens.length); i++) {
      const token = shuffledTokens[i];
      const drillType = drillPool[i] as 'listening' | 'translation' | 'fillBlank' | 'sentenceBuilder';
      
      let drill: PersonalizedDrill | null = null;
      
      switch (drillType) {
        case 'listening':
          drill = await generateListeningDrill(token, userId, languageCode, instructLanguage);
          break;
        case 'translation':
          drill = await generateTranslationDrill(token, userId, languageCode, instructLanguage);
          break;
        case 'fillBlank':
          drill = await generateFillBlankDrill(token, userId, languageCode, instructLanguage);
          break;
        case 'sentenceBuilder':
          drill = await generateSentenceBuilderDrill(token, userId, languageCode, instructLanguage);
          break;
      }
      
      if (drill) {
        drills.push(drill);
      }
    }

    // Add one matching drill if we have enough tokens
    if (shuffledTokens.length >= 4) {
      const matchingDrill = await generateMatchingDrill(
        shuffledTokens.slice(0, 4), 
        userId, 
        languageCode, 
        instructLanguage
      );
      if (matchingDrill) {
        drills.push(matchingDrill);
      }
    }

    console.log(`Generated ${drills.length} personalized drills for user ${userId}`);
    return drills;
    
  } catch (error) {
    console.error('Failed to generate personalized drills:', error);
    return [];
  }
}; 