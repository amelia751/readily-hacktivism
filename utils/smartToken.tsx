import SmartDictionary, { SmartDictionaryRef } from '@/components/smartDictionary';
import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import {
  CalculatedTokenData,
  getTokenData,
  handleTokenClick,
  setTokenTrackingQueryClient
} from './tokenTracking';


// ============================================================================
// ENHANCED ERROR BOUNDARY HOOK
// ============================================================================


interface TokenError {
 type: 'loading' | 'click' | 'data';
 message: string;
 retry?: () => void;
}


const useTokenErrorHandler = () => {
 const [error, setError] = useState<TokenError | null>(null);


 const handleError = useCallback((error: any, type: TokenError['type'], retryFn?: () => void) => {
   // console.error(`🚨 [SMART_TOKEN_ERROR] ${type}:`, error);
   setError({
     type,
     message: error.message || 'An unexpected error occurred',
     retry: retryFn
   });
 }, []);


 const clearError = useCallback(() => {
   setError(null);
 }, []);


 return { error, handleError, clearError };
};


// ============================================================================
// ENHANCED SMART TOKEN HOOK
// ============================================================================


export const useSmartToken = (
 token: string,
 userId: string,
 languageCode: string,
 onTokenClick?: (tokenData: CalculatedTokenData) => void
) => {
 const [tokenData, setTokenData] = useState<CalculatedTokenData | null>(null);
 const [isTrackingLoading, setIsTrackingLoading] = useState(false);
 const dictionaryRef = useRef<SmartDictionaryRef>(null);
 const { error, handleError, clearError } = useTokenErrorHandler();
  // Get query client for caching
 const queryClient = useQueryClient();
  // Set up the query client for token tracking cache
 useEffect(() => {
   if (queryClient) {
     setTokenTrackingQueryClient(queryClient);
   }
 }, [queryClient]);


 // Memoize token validation to avoid recalculation
 const isValidWord = useMemo(() => {
   return /[\u4e00-\u9fff\u0900-\u097F\u0980-\u09FF\u0A80-\u0AFF\u0B80-\u0BFF\u0C00-\u0C7F\u0C80-\u0CFF\u0D00-\u0D7F\u0400-\u04FF\uAC00-\uD7AF\u1100-\u11FF\u0600-\u06FF\u0750-\u077F\u0E00-\u0E7F\u3040-\u309F\u30A0-\u30FF\w]/.test(token) && token.trim().length > 0;
 }, [token]);


 // Load initial token data with cache-first approach
 useEffect(() => {
   const loadTokenData = async () => {
     if (!isValidWord || !userId || !languageCode) return;
    
     try {
       clearError();
       
       // 🚀 CACHE-FIRST: Check TanStack Query cache before making individual calls
       const queryKey = ['tokenData', userId, languageCode, token];
       const cachedData = queryClient.getQueryData(queryKey) as CalculatedTokenData | undefined;
       
       if (cachedData) {
         // Use cached data immediately - no database call needed
         setTokenData(cachedData);
         // Only log if it's a learning word to reduce noise
         if (cachedData.status === 'learning') {
           // console.log(`⚡ [SMART_TOKEN] Cache hit for learning word "${token}":`, cachedData.status);
         }
         return;
       }
       
       // Fallback to individual call if not in cache
       const data = await getTokenData(userId, languageCode, token);
       setTokenData(data);
       
       // Only log individual loads for learning words to reduce noise
       if (data && data.status === 'learning') {
         // console.log(`📦 [SMART_TOKEN] Individual load for "${token}":`, data.status);
       }
     } catch (error) {
       handleError(error, 'loading', () => loadTokenData());
     }
   };


   loadTokenData();
 }, [token, userId, languageCode, isValidWord, handleError, clearError, queryClient]);


 // Handle token deletion from SmartDictionary
 const handleTokenDeleted = useCallback(() => {
   // console.log(`Token "${token}" was deleted from tracking database`);
   setTokenData(null); // Reset to untracked state
   clearError();
 }, [token, clearError]);


 // Enhanced token press handler with optimistic updates
 const handleTokenPress = useCallback(async () => {
   if (isTrackingLoading || !isValidWord || !userId || !languageCode) return;
  
   // console.log(`📦 [SMART_TOKEN] Token pressed: "${token}"`);
   setIsTrackingLoading(true);
   clearError();
  
   try {
     // Use the unified system for optimistic updates
     const updatedData = await handleTokenClick(userId, languageCode, token);
     // console.log(`⚡ [SMART_TOKEN] Updated token data for "${token}":`, updatedData);
     setTokenData(updatedData);
     onTokenClick?.(updatedData);
    
     // Open SmartDictionary modal
     if (dictionaryRef.current) {
       dictionaryRef.current.openModal();
     }
   } catch (error) {
     handleError(error, 'click', handleTokenPress);
   } finally {
     setIsTrackingLoading(false);
   }
 }, [isTrackingLoading, isValidWord, userId, languageCode, token, onTokenClick, handleError, clearError]);


 // Memoized background color calculation
 const backgroundColor = useMemo((): string => {
   if (isTrackingLoading) return '#e5e7eb'; // gray-200 for loading state
   if (!tokenData) return 'transparent'; // Transparent for untracked words
  
   switch (tokenData.status) {
     case 'new':
       return 'transparent'; // Won't occur since new words aren't in DB yet
     case 'learning':
       return '#fef3c7'; // yellow-100 for learning words
     case 'mastered':
       return 'transparent'; // No highlighting for mastered words
     default:
       return 'transparent';
   }
 }, [isTrackingLoading, tokenData]);


 // Visual feedback improvements
 const getTextStyle = useMemo(() => {
   const baseStyle = { opacity: 1 };
  
   if (isTrackingLoading) {
     return { ...baseStyle, opacity: 0.7 };
   }
  
   return baseStyle;
 }, [isTrackingLoading, tokenData]);


 return {
   tokenData,
   isTrackingLoading,
   dictionaryRef,
   handleTokenPress,
   handleTokenDeleted,
   backgroundColor,
   textStyle: getTextStyle,
   isValidWord,
   error
 };
};


// ============================================================================
// ENHANCED PUNCTUATION HANDLING WITH CONTRACTIONS
// ============================================================================

// Define punctuation types for better spacing control
export const PUNCTUATION_TYPES = {
  // Closing punctuation that should be tight to previous token
  CLOSING: new Set([
    '.', ',', '!', '?', ';', ':', '\u2026', // …
    '\u3002', '\uFF0C', '\uFF01', '\uFF1F', '\uFF1B', '\uFF1A', '\u3001', // 。，！？；：、
    ')', ']', '}', '\u00BB', '\u203A', '"', '\u2019', '\u300D', '\u300F', '\u3011', '\u300B', '\u3009', // 」』】》〉
    '\uFE5A', '\uFE5C', '\uFE5E' // ﹚﹜﹞
  ]),
  
  // Opening punctuation that should be tight to next token
  OPENING: new Set([
    '(', '[', '{', '\u00AB', '\u2039', '"', '\u2018', '\u300C', '\u300E', '\u3010', '\u300A', '\u3008', // 「『【《〈
    '\u00BF', '\u00A1', '\uFE59', '\uFE5B', '\uFE5D' // ¿¡﹙﹛﹝
  ]),
  
  // Punctuation that needs space on both sides
  SPACED: new Set([
    '\u2014', '\u2013', '-', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*', // —–
    '_', '=', '+', '<', '>', '~', '`'
  ]),
  
  // CJK punctuation with minimal spacing
  CJK: new Set([
    '\u3002', '\uFF0C', '\uFF01', '\uFF1F', '\uFF1B', '\uFF1A', '\u3001', '\u2026', '\u2014', '\u2013', '\u301C', // 。，！？；：、…—–〜
    '\u300C', '\u300D', '\u300E', '\u300F', '\u3010', '\u3011', '\u300A', '\u300B', '\u3008', '\u3009', // 「」『』【】《》〈〉
    '\uFE4F', '\uFE51', '\uFE54', '\uFE55', '\uFE56', '\uFE57', '\uFE59', '\uFE5A', '\uFE5B', '\uFE5C', '\uFE5D', '\uFE5E' // ﹏﹑﹔﹕﹖﹗﹙﹚﹛﹜﹝﹞
  ])
};

// Language-specific contraction patterns
export const CONTRACTION_PATTERNS: Record<string, {
  patterns: RegExp[];
  description: string;
  examples: string[];
}> = {
  'en': {
    patterns: [
      /^(I|you|he|she|it|we|they)'(ll|re|ve|d)$/i, // I'll, you're, we've, they'd
      /^(can|won|don|didn|couldn|wouldn|shouldn|isn|aren|wasn|weren|haven|hasn|hadn)'t$/i, // can't, won't, don't, etc.
      /^(I|you|we|they)'m$/i, // I'm, you're (archaic)
      /^(let|that|here|there|where|what|who|how)'s$/i, // let's, that's, here's, etc.
      /^(o|ma|pa)'[a-z]+$/i, // o'clock, ma'am, pa'am
      /^[a-z]+'[a-z]*$/i, // General contractions with apostrophes
    ],
    description: 'English contractions with apostrophes',
    examples: ["I'll", "don't", "it's", "we're", "can't", "o'clock"]
  },
  'fr': {
    patterns: [
      /^(l|d|j|m|t|s|c|n)'[aeiouhy].*$/i, // l'eau, d'abord, j'ai, m'appelle, t'aimes, s'il, c'est, n'est
      /^qu'.*$/i, // qu'est-ce, qu'il, qu'elle
      /^jusqu'.*$/i, // jusqu'à, jusqu'ici
      /^quelqu'.*$/i, // quelqu'un, quelqu'une
      /^presqu'.*$/i, // presqu'île
      /^aujourd'hui$/i, // aujourd'hui (special case)
    ],
    description: 'French elision and contractions',
    examples: ["l'eau", "j'ai", "qu'est-ce", "aujourd'hui", "d'abord"]
  },
  'it': {
    patterns: [
      /^(l|d|dell|dall|nell|sull|all)'[aeiou].*$/i, // l'acqua, d'oro, dell'uomo, dall'alto
      /^un'.*$/i, // un'amica, un'ora
      /^(c|v|m|t|s)'[eèéê].*$/i, // c'è, v'è, m'è, t'è, s'è
      /^po'$/i, // po' (short for poco)
    ],
    description: 'Italian elision and contractions',
    examples: ["l'acqua", "dell'uomo", "un'amica", "c'è", "po'"]
  },
  'es': {
    patterns: [
      /^(del|al)$/i, // del (de + el), al (a + el)
      // Note: Spanish has fewer contractions than English/French/Italian
    ],
    description: 'Spanish contractions',
    examples: ["del", "al"]
  },
  'pt': {
    patterns: [
      /^(do|da|dos|das|no|na|nos|nas|pelo|pela|pelos|pelas)$/i, // Portuguese contractions
      /^(dum|duma|duns|dumas|num|numa|nuns|numas)$/i, // Colloquial contractions
      /^(à|às|ao|aos)$/i, // Preposition + article contractions
    ],
    description: 'Portuguese contractions',
    examples: ["do", "da", "no", "na", "pelo", "pela", "às"]
  },
  'de': {
    patterns: [
      /^(zum|zur|vom|beim|im|am|ins|ans|aufs|fürs|durchs|ums|übers|unters|hinters|vors)$/i, // German contractions
      /^(der|die|das)'s$/i, // Possessive 's (less common)
    ],
    description: 'German contractions and compound prepositions',
    examples: ["zum", "zur", "vom", "beim", "im", "am", "ins", "ans"]
  },
  'nl': {
    patterns: [
      /^'(t|s|k|m|n)$/i, // 't, 's, 'k, 'm, 'n (shortened forms)
      /^(z'n|d'r)$/i, // z'n (zijn), d'r (der/daar)
    ],
    description: 'Dutch contractions and shortened forms',
    examples: ["'t", "'s", "'k", "z'n", "d'r"]
  },
  'pl': {
    patterns: [
      /^[a-ząćęłńóśźż]+'[a-ząćęłńóśźż]*$/i, // Polish words with apostrophes (rare but exist)
    ],
    description: 'Polish contractions (rare)',
    examples: ["w'środku"] // Very rare in Polish
  },
  'ru': {
    patterns: [
      // Russian doesn't typically use apostrophes for contractions
      // But foreign words or transliterations might
      /^[а-яё]+'[а-яё]*$/i,
    ],
    description: 'Russian words with apostrophes (foreign/transliterated)',
    examples: ["д'Артаньян"] // Foreign names primarily
  },
  'tr': {
    patterns: [
      // Turkish uses apostrophes for proper nouns with suffixes
      /^[A-ZÇĞIİÖŞÜ][a-zçğıiöşü]*'[a-zçğıiöşü]+$/,
    ],
    description: 'Turkish proper nouns with apostrophes',
    examples: ["İstanbul'da", "Ankara'nın", "Türkiye'de"]
  },
  'vi': {
    patterns: [
      // Vietnamese doesn't typically use apostrophes for contractions
      // But may appear in foreign words or names
      /^[a-záàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]+'[a-záàảãạăắằẳẵặâấầẩẫậéèẻẽẹêếềểễệíìỉĩịóòỏõọôốồổỗộơớờởỡợúùủũụưứừửữựýỳỷỹỵđ]*$/i,
    ],
    description: 'Vietnamese words with apostrophes (foreign)',
    examples: ["O'Brien", "McDonald's"] // Foreign names/brands primarily
  },
  'ar': {
    patterns: [
      // Arabic uses different punctuation systems
      // Apostrophes are rare except in transliterations
      /^[ابتثجحخدذرزسشصضطظعغفقكلمنهوي]+'[ابتثجحخدذرزسشصضطظعغفقكلمنهوي]*$/,
    ],
    description: 'Arabic words with apostrophes (transliterated)',
    examples: ["ع'باس", "ص'دام"] // Rare, mainly in names
  },
  'th': {
    patterns: [
      // Thai doesn't use apostrophes for contractions
      // But may appear in foreign words
      /^[ก-๙]+'[ก-๙]*$/,
    ],
    description: 'Thai words with apostrophes (foreign)',
    examples: ["McDonald's", "O'Brien"] // Foreign names/brands
  },
  'hi': {
    patterns: [
      // Hindi doesn't typically use apostrophes
      // But may appear in English loanwords or names
      /^[अ-ह]+'[अ-ह]*$/,
    ],
    description: 'Hindi words with apostrophes (foreign)',
    examples: ["O'Brien", "McDonald's"] // Foreign names/brands primarily
  },
  'ja': {
    patterns: [
      // Japanese doesn't use apostrophes for contractions
      // But may appear in foreign katakana words
      /^[ァ-ヶ]+'[ァ-ヶ]*$/,
    ],
    description: 'Japanese katakana words with apostrophes (foreign)',
    examples: ["マクドナルド'ス", "オ'ブライエン"] // Foreign names/brands in katakana
  },
  'ko': {
    patterns: [
      // Korean doesn't use apostrophes for contractions
      // But may appear in foreign words
      /^[가-힣]+'[가-힣]*$/,
    ],
    description: 'Korean words with apostrophes (foreign)',
    examples: ["맥도날드'스", "오'브라이언"] // Foreign names/brands
  },
  'zh-CN': {
    patterns: [
      // Chinese doesn't use apostrophes for contractions
      // But may appear in foreign names or pinyin
      /^[一-龯]+'[一-龯]*$/,
    ],
    description: 'Chinese words with apostrophes (foreign)',
    examples: ["麦当劳'斯", "奥'布莱恩"] // Foreign names/brands
  },
  'id': {
    patterns: [
      // Indonesian doesn't typically use apostrophes for contractions
      // But may appear in foreign words or colloquial speech
      /^[a-z]+'[a-z]*$/i,
    ],
    description: 'Indonesian words with apostrophes (colloquial/foreign)',
    examples: ["McDonald's", "O'Brien", "ga'"] // Foreign names and some colloquial
  },
  'sw': {
    patterns: [
      // Swahili doesn't typically use apostrophes for contractions
      // But may appear in foreign words
      /^[a-z]+'[a-z]*$/i,
    ],
    description: 'Swahili words with apostrophes (foreign)',
    examples: ["McDonald's", "O'Brien"] // Foreign names/brands primarily
  }
};

// Combined punctuation set
export const ALL_PUNCTUATION = new Set([
  ...PUNCTUATION_TYPES.CLOSING,
  ...PUNCTUATION_TYPES.OPENING,
  ...PUNCTUATION_TYPES.SPACED,
  ...PUNCTUATION_TYPES.CJK
]);

// Helper functions for punctuation detection
export const isClosingPunctuation = (token: string): boolean => PUNCTUATION_TYPES.CLOSING.has(token);
export const isOpeningPunctuation = (token: string): boolean => PUNCTUATION_TYPES.OPENING.has(token);
export const isSpacedPunctuation = (token: string): boolean => PUNCTUATION_TYPES.SPACED.has(token);
export const isCJKPunctuation = (token: string): boolean => PUNCTUATION_TYPES.CJK.has(token);
export const isPunctuation = (token: string): boolean => ALL_PUNCTUATION.has(token);

// Check if a token is a contraction in the given language
export const isContraction = (token: string, languageCode: string): boolean => {
  const patterns = CONTRACTION_PATTERNS[languageCode];
  if (!patterns) return false;
  
  return patterns.patterns.some(pattern => pattern.test(token));
};

// Calculate proper spacing for tokens
export const getTokenSpacing = (
  token: string, 
  index: number, 
  tokens: string[], 
  fontSize: number,
  languageCode: string = 'en'
): { marginLeft: number; marginRight: number; preventLineStart?: boolean } => {
  const prevToken = index > 0 ? tokens[index - 1] : null;
  const nextToken = index < tokens.length - 1 ? tokens[index + 1] : null;
  
  const currentIsPunctuation = isPunctuation(token);
  const currentIsContraction = isContraction(token, languageCode);
  const prevIsPunctuation = prevToken ? isPunctuation(prevToken) : false;
  const nextIsPunctuation = nextToken ? isPunctuation(nextToken) : false;
  
  // Default spacing
  let marginLeft = 0;
  let marginRight = fontSize * 0.15; // Small default space between tokens
  let preventLineStart = false;
  
  // Handle contractions first (they should be treated as single units)
  if (currentIsContraction) {
    // Contractions get normal word spacing
    marginLeft = fontSize * 0.15;
    marginRight = fontSize * 0.15;
    
    // Adjust for surrounding punctuation
    if (prevIsPunctuation && prevToken && isOpeningPunctuation(prevToken)) {
      marginLeft = -fontSize * 0.05; // Pull closer to opening punctuation
    }
    if (nextIsPunctuation && nextToken && isClosingPunctuation(nextToken)) {
      marginRight = -fontSize * 0.05; // Allow closing punctuation to be tighter
    }
    
    return { marginLeft, marginRight, preventLineStart: false };
  }
  
  if (currentIsPunctuation) {
    if (isClosingPunctuation(token)) {
      // Closing punctuation: tight to previous, normal space after
      marginLeft = -fontSize * 0.05; // Pull closer to previous token
      marginRight = isCJKPunctuation(token) ? fontSize * 0.1 : fontSize * 0.2;
      preventLineStart = true; // Never start line with closing punctuation
    } else if (isOpeningPunctuation(token)) {
      // Opening punctuation: normal space before, tight to next
      marginLeft = fontSize * 0.15;
      marginRight = -fontSize * 0.05; // Pull next token closer
    } else if (isSpacedPunctuation(token)) {
      // Spaced punctuation: normal space on both sides
      marginLeft = fontSize * 0.15;
      marginRight = fontSize * 0.15;
    }
  } else {
    // Regular word token
    if (prevIsPunctuation && prevToken && isOpeningPunctuation(prevToken)) {
      marginLeft = -fontSize * 0.05; // Pull closer to opening punctuation
    }
    if (nextIsPunctuation && nextToken && isClosingPunctuation(nextToken)) {
      marginRight = -fontSize * 0.05; // Allow closing punctuation to be tighter
    }
  }
  
  return { marginLeft, marginRight, preventLineStart };
};


// ============================================================================
// ENHANCED SMART TOKEN COMPONENT
// ============================================================================


export interface SmartTokenProps {
  token: string;
  userId: string;
  languageCode: string;
  onTokenClick?: (tokenData: CalculatedTokenData) => void;
  fontSize?: number;
  fontFamily?: string;
  textStyle?: object;
  showErrorFeedback?: boolean;
  // New props for advanced spacing
  index?: number;
  tokens?: string[];
  preventOrphanPunctuation?: boolean;
  disableHighlighting?: boolean;
}

export const SmartToken: React.FC<SmartTokenProps> = React.memo(({
  token,
  userId,
  languageCode,
  onTokenClick,
  fontSize = 16,
  fontFamily,
  textStyle,
  showErrorFeedback = false,
  index = 0,
  tokens = [token],
  preventOrphanPunctuation = true,
  disableHighlighting = false
}) => {
  const {
    tokenData,
    isTrackingLoading,
    dictionaryRef,
    handleTokenPress,
    handleTokenDeleted,
    backgroundColor,
    textStyle: computedTextStyle,
    isValidWord,
    error
  } = useSmartToken(token, userId, languageCode, onTokenClick);

  // Calculate proper spacing - MUST be called before any early returns
  const spacing = useMemo(() => 
    getTokenSpacing(token, index, tokens, fontSize, languageCode), 
    [token, index, tokens, fontSize, languageCode]
  );

  // Enhanced visual styles for interactive tokens - MUST be called before any early returns
  const containerStyle = useMemo(() => ({
    backgroundColor: disableHighlighting ? 'transparent' : backgroundColor,
    paddingHorizontal: 1,
    paddingVertical: 0, // Remove vertical padding to fix alignment
    marginLeft: spacing.marginLeft,
    marginRight: spacing.marginRight,
    marginTop: 0, // Ensure no top margin
    marginBottom: 0, // Ensure no bottom margin
    borderRadius: 2,
    // Loading state visual feedback
    ...(isTrackingLoading && {
      transform: [{ scale: 0.98 }],
    }),
  }), [backgroundColor, spacing, isTrackingLoading, disableHighlighting]);

  const finalTextStyle = useMemo(() => [
    { 
      fontSize, 
      fontFamily, 
      color: '#374151',
      lineHeight: fontSize * 1.4,
      // Fix baseline alignment for consistency
      textAlignVertical: 'bottom',
      includeFontPadding: false,
      // Remove any vertical offset
      marginTop: 0,
      marginBottom: 0,
      paddingTop: 0,
      paddingBottom: 0,
    },
    computedTextStyle,
    textStyle
  ], [fontSize, fontFamily, computedTextStyle, textStyle]);

  // If it's punctuation, render with proper spacing
  if (isPunctuation(token)) {
    return (
      <Text 
        style={[
          { 
            fontSize, 
            fontFamily, 
            color: '#374151',
            marginLeft: spacing.marginLeft,
            marginRight: spacing.marginRight,
            lineHeight: fontSize * 1.4,
            // Fix baseline alignment for punctuation
            textAlignVertical: 'bottom',
            includeFontPadding: false,
            // Remove any vertical offset
            marginTop: 0,
            marginBottom: 0,
            paddingTop: 0,
            paddingBottom: 0,
          }, 
          textStyle,
          // Prevent punctuation from starting a new line
          preventOrphanPunctuation && spacing.preventLineStart && {
            // This is a trick to prevent line breaks before this element
            textDecorationLine: 'none',
          }
        ]}
      >
        {token}
      </Text>
    );
  }

  // If it's not a valid word, render as text with spacing
  if (!isValidWord) {
    return (
      <Text 
        style={[
          { 
            fontSize, 
            fontFamily, 
            color: '#374151',
            marginLeft: spacing.marginLeft,
            marginRight: spacing.marginRight,
            lineHeight: fontSize * 1.4,
            // Fix baseline alignment
            textAlignVertical: 'bottom',
            includeFontPadding: false,
            // Remove any vertical offset
            marginTop: 0,
            marginBottom: 0,
            paddingTop: 0,
            paddingBottom: 0,
          }, 
          textStyle
        ]}
      >
        {token}
      </Text>
    );
  }

  return (
    <>
      <TouchableOpacity
        onPress={handleTokenPress}
        activeOpacity={0.7}
        disabled={isTrackingLoading}
        style={containerStyle}
        accessibilityLabel={`Token: ${token}`}
        accessibilityHint={tokenData ? `Status: ${tokenData.status}` : 'Tap to look up'}
      >
        <Text style={finalTextStyle}>
          {token}
        </Text>
        {/* Error indicator */}
        {error && showErrorFeedback && (
          <Text style={{ fontSize: 8, color: '#ef4444' }}>⚠️</Text>
        )}
      </TouchableOpacity>
     
      {/* Hidden SmartDictionary for modal functionality */}
      <SmartDictionary
        ref={dictionaryRef}
        word={token}
        hideClickableText={true}
        onTokenDeleted={handleTokenDeleted}
      />
    </>
  );
});

SmartToken.displayName = 'SmartToken';


// ============================================================================
// ENHANCED TOKENIZED TEXT COMPONENT
// ============================================================================


export interface SmartTokenizedTextProps {
  text: string;
  userId: string;
  languageCode: string;
  onTokenClick?: (tokenData: CalculatedTokenData) => void;
  tokenizeFunction?: (text: string) => string[];
  fontSize?: number;
  fontFamily?: string;
  textStyle?: object;
  containerStyle?: object;
  showErrorFeedback?: boolean;
  preventOrphanPunctuation?: boolean;
  disableHighlighting?: boolean;
}

export const SmartTokenizedText: React.FC<SmartTokenizedTextProps> = React.memo(({
  text,
  userId,
  languageCode,
  onTokenClick,
  tokenizeFunction = defaultTokenizer,
  fontSize,
  fontFamily,
  textStyle,
  containerStyle,
  showErrorFeedback = false,
  preventOrphanPunctuation = true,
  disableHighlighting = false
}) => {
  // Memoize tokenization to avoid recalculation
  const tokens = useMemo(() => tokenizeFunction(text), [text, tokenizeFunction]);

  return (
    <View style={[{ 
      flexDirection: 'row', 
      flexWrap: 'wrap', 
      alignItems: 'baseline', // Ensure all tokens align to the same baseline
      // Remove any container padding that might affect alignment
      paddingTop: 0,
      paddingBottom: 0,
      marginTop: 0,
      marginBottom: 0,
    }, containerStyle]}>
      {tokens.map((token, index) => (
        <SmartToken
          key={`${token}-${index}`} // Include index to handle duplicate tokens
          token={token}
          userId={userId}
          languageCode={languageCode}
          onTokenClick={onTokenClick}
          fontSize={fontSize}
          fontFamily={fontFamily}
          textStyle={textStyle}
          showErrorFeedback={showErrorFeedback}
          index={index}
          tokens={tokens}
          preventOrphanPunctuation={preventOrphanPunctuation}
          disableHighlighting={disableHighlighting}
        />
      ))}
    </View>
  );
});

SmartTokenizedText.displayName = 'SmartTokenizedText';


// ============================================================================
// ENHANCED TOKENIZER
// ============================================================================


const defaultTokenizer = (text: string): string[] => {
 const tokens: string[] = [];
 let currentToken = '';
 
 for (let i = 0; i < text.length; i++) {
   const char = text[i];
  
   // Handle punctuation and whitespace
   if (/[！。？，、；：\s]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     if (char.trim()) {
       tokens.push(char);
     }
     continue;
   }
  
   // For Chinese characters, try to group them into meaningful units
   if (/[\u4e00-\u9fff]/.test(char)) {
     const nextChar = text[i + 1];
     const nextNextChar = text[i + 2];
    
     // Try 3-character combination first
     if (nextChar && nextNextChar && /[\u4e00-\u9fff]/.test(nextChar) && /[\u4e00-\u9fff]/.test(nextNextChar)) {
       const threeChar = char + nextChar + nextNextChar;
       if (isLikelyChineseWord(threeChar)) {
         if (currentToken) {
           tokens.push(currentToken);
           currentToken = '';
         }
         tokens.push(threeChar);
         i += 2;
         continue;
       }
     }
    
     // Try 2-character combination
     if (nextChar && /[\u4e00-\u9fff]/.test(nextChar)) {
       const twoChar = char + nextChar;
       if (isLikelyChineseWord(twoChar)) {
         if (currentToken) {
           tokens.push(currentToken);
           currentToken = '';
         }
         tokens.push(twoChar);
         i += 1;
         continue;
       }
     }
    
     // Single character
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   } 
   // Handle Devanagari script (Hindi, Marathi, Nepali) - break into individual characters for better clicking
   else if (/[\u0900-\u097F]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Gujarati script - break into individual characters for better clicking
   else if (/[\u0A80-\u0AFF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Bengali script - break into individual characters for better clicking
   else if (/[\u0980-\u09FF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Tamil script - break into individual characters for better clicking
   else if (/[\u0B80-\u0BFF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Telugu script - break into individual characters for better clicking
   else if (/[\u0C00-\u0C7F]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Kannada script - break into individual characters for better clicking
   else if (/[\u0C80-\u0CFF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Malayalam script - break into individual characters for better clicking
   else if (/[\u0D00-\u0D7F]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Arabic script (Arabic, Urdu) - break into individual characters for better clicking
   else if (/[\u0600-\u06FF\u0750-\u077F]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Korean Hangul - break into individual syllables for better clicking
   else if (/[\uAC00-\uD7AF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Japanese Hiragana and Katakana - break into individual characters
   else if (/[\u3040-\u309F\u30A0-\u30FF]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   // Handle Thai script - break into individual characters (Thai doesn't use spaces)
   else if (/[\u0E00-\u0E7F]/.test(char)) {
     if (currentToken) {
       tokens.push(currentToken);
       currentToken = '';
     }
     tokens.push(char);
   }
   else {
     // Non-script character (Latin, Cyrillic, etc.)
     currentToken += char;
   }
 }
 
 if (currentToken) {
   tokens.push(currentToken);
 }
 
 return tokens.filter(token => token.trim().length > 0);
};


// Enhanced Chinese word detection with expanded vocabulary
const isLikelyChineseWord = (text: string): boolean => {
 const commonTwoChar = [
   '你好', '世界', '这是', '一个', '示例', '文本', '演示', '词汇', '跟踪',
   '智能', '字典', '功能', '每个', '可以', '点击', '学习', '进度', '现在',
   '时间', '地方', '人们', '工作', '生活', '问题', '方法', '系统', '重要',
   '应该', '可能', '需要', '知道', '看到', '听到', '想到', '做到', '得到',
   '因为', '所以', '但是', '如果', '虽然', '然后', '开始', '结束', '继续',
   '发现', '创造', '改变', '提高', '学会', '理解', '记住', '忘记', '希望'
 ];
  const commonThreeChar = [
   '智能字典', '词汇跟踪', '学习进度', '示例文本', '用户体验', '系统优化',
   '性能提升', '缓存机制', '数据库', '移动应用', '人工智能', '机器学习'
 ];
  if (text.length === 2) {
   return commonTwoChar.includes(text);
 } else if (text.length === 3) {
   return commonThreeChar.includes(text);
 }
  return false;
};

