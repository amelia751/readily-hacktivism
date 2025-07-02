import { useQueryClient } from '@tanstack/react-query';
import React, { useEffect, useRef, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import SmartDictionary, { SmartDictionaryRef } from '../components/smartDictionary';
import {
  CalculatedTokenData,
  getCachedTokenData,
  getTokenData,
  handleCachedTokenClick,
  handleTokenClick,
  setCacheQueryClient
} from './tokenTracking';

// Hook for managing token state and interactions
export const useSmartToken = (
  token: string,
  userId: string,
  languageCode: string,
  onTokenClick?: (tokenData: CalculatedTokenData) => void
) => {
  const [tokenData, setTokenData] = useState<CalculatedTokenData | null>(null);
  const [isTrackingLoading, setIsTrackingLoading] = useState(false);
  const dictionaryRef = useRef<SmartDictionaryRef>(null);
  
  // Get query client for caching
  const queryClient = useQueryClient();
  
  // Set up the query client for token tracking cache
  useEffect(() => {
    if (queryClient) {
      setCacheQueryClient(queryClient);
    }
  }, [queryClient]);

  // Load initial token data for tracking using cached version
  useEffect(() => {
    const loadTokenData = async () => {
      try {
        // Use cached version for better performance
        const data = await getCachedTokenData(userId, languageCode, token);
        setTokenData(data);
        console.log(`📦 [SMART_TOKEN] Loaded token data for "${token}":`, data);
      } catch (error) {
        console.error('Failed to load token data:', error);
        // Fallback to original function if cached version fails
        try {
          const data = await getTokenData(userId, languageCode, token);
          setTokenData(data);
        } catch (fallbackError) {
          console.error('Fallback token loading also failed:', fallbackError);
        }
      }
    };

    if (isValidWord(token) && userId && languageCode) {
      loadTokenData();
    }
  }, [token, userId, languageCode]);

  // Check if token is a valid word (not punctuation or whitespace)
  const isValidWord = (token: string): boolean => {
    return /[\u4e00-\u9fff\u0900-\u097F\u0400-\u04FF\uAC00-\uD7AF\u1100-\u11FF\u0600-\u06FF\u0750-\u077F\u0E00-\u0E7F\u3040-\u309F\u30A0-\u30FF\w]/.test(token) && token.trim().length > 0;
  };

  // Handle token deletion from SmartDictionary
  const handleTokenDeleted = () => {
    console.log(`Token "${token}" was deleted from tracking database`);
    setTokenData(null); // Reset to untracked state
  };

  // Handle both tracking and dictionary opening using cached version
  const handleTokenPress = async () => {
    if (isTrackingLoading || !isValidWord(token) || !userId || !languageCode) return;
    
    console.log(`📦 [SMART_TOKEN] Token pressed: "${token}"`);
    setIsTrackingLoading(true);
    
    try {
      // Use cached version for better performance and optimistic updates
      const updatedData = await handleCachedTokenClick(userId, languageCode, token);
      console.log(`⚡ [SMART_TOKEN] Updated token data for "${token}":`, updatedData);
      setTokenData(updatedData);
      onTokenClick?.(updatedData);
      
      // Open SmartDictionary modal
      if (dictionaryRef.current) {
        dictionaryRef.current.openModal();
      }
    } catch (error) {
      console.error('Failed to handle cached token click:', error);
      // Fallback to original function
      try {
        const updatedData = await handleTokenClick(userId, languageCode, token);
        setTokenData(updatedData);
        onTokenClick?.(updatedData);
        
        if (dictionaryRef.current) {
          dictionaryRef.current.openModal();
        }
      } catch (fallbackError) {
        console.error('Fallback token click also failed:', fallbackError);
      }
    } finally {
      setIsTrackingLoading(false);
    }
  };

  // Get background color based on token status
  const getBackgroundColor = (): string => {
    if (isTrackingLoading) return '#e5e7eb'; // gray-200 for loading state only
    if (!tokenData) return 'transparent'; // White/transparent for untracked words
    
    console.log(`Token "${token}" status: ${tokenData.status}`);
    
    switch (tokenData.status) {
      case 'new':
        return 'transparent'; // This case won't actually occur since new words aren't in DB yet
      case 'learning':
        return '#fef3c7'; // yellow-100 for learning words
      case 'mastered':
        return 'transparent'; // White/transparent for mastered words
      default:
        return 'transparent';
    }
  };

  return {
    tokenData,
    isTrackingLoading,
    dictionaryRef,
    handleTokenPress,
    handleTokenDeleted,
    getBackgroundColor,
    isValidWord: isValidWord(token)
  };
};

// SmartToken Component
interface SmartTokenProps {
  token: string;
  userId: string;
  languageCode: string;
  onTokenClick?: (tokenData: CalculatedTokenData) => void;
  fontSize?: number;
  fontFamily?: string;
  textStyle?: any;
}

export const SmartToken: React.FC<SmartTokenProps> = ({ 
  token, 
  userId, 
  languageCode, 
  onTokenClick,
  fontSize = 16,
  fontFamily,
  textStyle
}) => {
  const {
    tokenData,
    isTrackingLoading,
    dictionaryRef,
    handleTokenPress,
    handleTokenDeleted,
    getBackgroundColor,
    isValidWord
  } = useSmartToken(token, userId, languageCode, onTokenClick);

  // If it's punctuation or whitespace, just render as text
  if (!isValidWord) {
    return (
      <Text style={[{ fontSize, fontFamily, color: '#374151' }, textStyle]}>
        {token}
      </Text>
    );
  }

  const backgroundColor = getBackgroundColor();

  return (
    <>
      <TouchableOpacity
        onPress={handleTokenPress}
        activeOpacity={0.7}
        disabled={isTrackingLoading}
        style={{
          backgroundColor,
          paddingHorizontal: 1,
          paddingVertical: 1,
          marginRight: 1,
          borderRadius: 2,
        }}
      >
        <Text style={[{ fontSize, fontFamily, color: '#374151' }, textStyle]}>
          {token}
        </Text>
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
};

// Tokenized Text Component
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
}

export const SmartTokenizedText: React.FC<SmartTokenizedTextProps> = ({ 
  text, 
  userId, 
  languageCode, 
  onTokenClick,
  tokenizeFunction = defaultTokenizer,
  fontSize,
  fontFamily,
  textStyle,
  containerStyle
}) => {
  const tokens = tokenizeFunction(text);

  return (
    <View style={[{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center' }, containerStyle]}>
      {tokens.map((token, index) => (
        <SmartToken
          key={index}
          token={token}
          userId={userId}
          languageCode={languageCode}
          onTokenClick={onTokenClick}
          fontSize={fontSize}
          fontFamily={fontFamily}
          textStyle={textStyle}
        />
      ))}
    </View>
  );
};

// Default tokenizer function (you can pass your own)
const defaultTokenizer = (text: string): string[] => {
  // Simple tokenization - you can replace this with your enhanced Chinese tokenizer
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

// Helper function for Chinese word detection
const isLikelyChineseWord = (text: string): boolean => {
  const commonTwoChar = [
    '你好', '世界', '这是', '一个', '示例', '文本', '演示', '词汇', '跟踪', 
    '智能', '字典', '功能', '每个', '可以', '点击', '学习', '进度', '现在',
    '时间', '地方', '人们', '工作', '生活', '问题', '方法', '系统', '重要',
    '应该', '可能', '需要', '知道', '看到', '听到', '想到', '做到', '得到'
  ];
  
  const commonThreeChar = [
    '智能字典', '词汇跟踪', '学习进度', '示例文本'
  ];
  
  if (text.length === 2) {
    return commonTwoChar.includes(text);
  } else if (text.length === 3) {
    return commonThreeChar.includes(text);
  }
  
  return false;
}; 