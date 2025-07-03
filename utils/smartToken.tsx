import { useQueryClient } from '@tanstack/react-query';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import SmartDictionary, { SmartDictionaryRef } from '../components/smartDictionary';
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
   console.error(`🚨 [SMART_TOKEN_ERROR] ${type}:`, error);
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
   return /[\u4e00-\u9fff\u0900-\u097F\u0400-\u04FF\uAC00-\uD7AF\u1100-\u11FF\u0600-\u06FF\u0750-\u077F\u0E00-\u0E7F\u3040-\u309F\u30A0-\u30FF\w]/.test(token) && token.trim().length > 0;
 }, [token]);


 // Load initial token data with improved error handling
 useEffect(() => {
   const loadTokenData = async () => {
     if (!isValidWord || !userId || !languageCode) return;
    
     try {
       clearError();
       const data = await getTokenData(userId, languageCode, token);
       setTokenData(data);
       console.log(`📦 [SMART_TOKEN] Loaded token data for "${token}":`, data);
     } catch (error) {
       handleError(error, 'loading', () => loadTokenData());
     }
   };


   loadTokenData();
 }, [token, userId, languageCode, isValidWord, handleError, clearError]);


 // Handle token deletion from SmartDictionary
 const handleTokenDeleted = useCallback(() => {
   console.log(`Token "${token}" was deleted from tracking database`);
   setTokenData(null); // Reset to untracked state
   clearError();
 }, [token, clearError]);


 // Enhanced token press handler with optimistic updates
 const handleTokenPress = useCallback(async () => {
   if (isTrackingLoading || !isValidWord || !userId || !languageCode) return;
  
   console.log(`📦 [SMART_TOKEN] Token pressed: "${token}"`);
   setIsTrackingLoading(true);
   clearError();
  
   try {
     // Use the unified system for optimistic updates
     const updatedData = await handleTokenClick(userId, languageCode, token);
     console.log(`⚡ [SMART_TOKEN] Updated token data for "${token}":`, updatedData);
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
  
   if (__DEV__) {
     console.log(`Token "${token}" status: ${tokenData.status}`);
   }
  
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
 }, [isTrackingLoading, tokenData, token]);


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
// ENHANCED SMART TOKEN COMPONENT
// ============================================================================


interface SmartTokenProps {
 token: string;
 userId: string;
 languageCode: string;
 onTokenClick?: (tokenData: CalculatedTokenData) => void;
 fontSize?: number;
 fontFamily?: string;
 textStyle?: any;
 showErrorFeedback?: boolean;
}


export const SmartToken: React.FC<SmartTokenProps> = React.memo(({
 token,
 userId,
 languageCode,
 onTokenClick,
 fontSize = 16,
 fontFamily,
 textStyle,
 showErrorFeedback = false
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


 // If it's punctuation or whitespace, just render as text
 if (!isValidWord) {
   return (
     <Text style={[{ fontSize, fontFamily, color: '#374151' }, textStyle]}>
       {token}
     </Text>
   );
 }


 // Enhanced visual styles
 const containerStyle = useMemo(() => ({
   backgroundColor,
   paddingHorizontal: 1,
   paddingVertical: 1,
   marginRight: 1,
   borderRadius: 2,
   // Loading state visual feedback
   ...(isTrackingLoading && {
     transform: [{ scale: 0.98 }],
   }),
 }), [backgroundColor, tokenData, isTrackingLoading]);


 const finalTextStyle = useMemo(() => [
   { fontSize, fontFamily, color: '#374151' },
   computedTextStyle,
   textStyle
 ], [fontSize, fontFamily, computedTextStyle, textStyle]);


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


interface SmartTokenizedTextProps {
 text: string;
 userId: string;
 languageCode: string;
 onTokenClick?: (tokenData: CalculatedTokenData) => void;
 tokenizeFunction?: (text: string) => string[];
 fontSize?: number;
 fontFamily?: string;
 textStyle?: any;
 containerStyle?: any;
 showErrorFeedback?: boolean;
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
 showErrorFeedback = false
}) => {
 // Memoize tokenization to avoid recalculation
 const tokens = useMemo(() => tokenizeFunction(text), [text, tokenizeFunction]);


 return (
   <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, containerStyle]}>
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
   } else {
     // Non-Chinese character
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

