import { fetchCourse } from '@/lib/queries';
import { SmartTokenizedText } from '@/utils/smartToken';
import {
  CalculatedTokenData,
  getCurrentUserId
} from '@/utils/tokenTracking';
import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import SmartDictionary from '../../components/smartDictionary';

// Sample text to demonstrate both features
const SAMPLE_TEXT = "你好世界！这是一个示例文本来演示词汇跟踪和智能字典功能。每个词都可以点击来跟踪学习进度。";

// Enhanced tokenizer for Chinese text - breaks into natural linguistic units
const tokenizeTextSimple = (text: string): string[] => {
  // For better Chinese word segmentation, we'll use a simple rule-based approach
  const tokens: string[] = [];
  let currentToken = '';
  
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    
    // Handle punctuation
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
      // Look ahead to form 2-3 character words (most common in Chinese)
      const nextChar = text[i + 1];
      const nextNextChar = text[i + 2];
      
      // Try 3-character combination first
      if (nextChar && nextNextChar && /[\u4e00-\u9fff]/.test(nextChar) && /[\u4e00-\u9fff]/.test(nextNextChar)) {
        const threeChar = char + nextChar + nextNextChar;
        // Check if it's a meaningful 3-character word (basic check)
        if (isLikelyChineseWord(threeChar)) {
          if (currentToken) {
            tokens.push(currentToken);
            currentToken = '';
          }
          tokens.push(threeChar);
          i += 2; // Skip next 2 characters
          continue;
        }
      }
      
      // Try 2-character combination
      if (nextChar && /[\u4e00-\u9fff]/.test(nextChar)) {
        const twoChar = char + nextChar;
        // Check if it's a meaningful 2-character word (basic check)
        if (isLikelyChineseWord(twoChar)) {
          if (currentToken) {
            tokens.push(currentToken);
            currentToken = '';
          }
          tokens.push(twoChar);
          i += 1; // Skip next character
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
      // Non-Chinese character (letters, numbers, etc.)
      currentToken += char;
    }
  }
  
  if (currentToken) {
    tokens.push(currentToken);
  }
  
  return tokens.filter(token => token.trim().length > 0);
};

// Basic heuristic to check if a Chinese character combination is likely a word
const isLikelyChineseWord = (text: string): boolean => {
  // Common 2-character word patterns and actual words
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

export default function TestScreen() {
  const [userId, setUserId] = useState<string>('');
  const [recentClicks, setRecentClicks] = useState<CalculatedTokenData[]>([]);
  
  // Get course data for current language
  const { data: courseRaw } = useQuery({ 
    queryKey: ['course'], 
    queryFn: fetchCourse 
  });
  const course = courseRaw || {};
  const currentLanguage = course.current_learn || 'zh-CN';

  // Get current user ID
  useEffect(() => {
    const loadUserId = async () => {
      try {
        const id = await getCurrentUserId();
        setUserId(id);
      } catch (error) {
        console.error('Failed to get user ID:', error);
      }
    };

    loadUserId();
  }, []);

  // Handle token click callback
  const handleTokenClickCallback = (tokenData: CalculatedTokenData) => {
    setRecentClicks(prev => [tokenData, ...prev.slice(0, 4)]); // Keep last 5 clicks
  };

  if (!userId) {
    return (
      <View className="flex-1 justify-center items-center">
        <Text className="text-gray-500">Loading user data...</Text>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1 bg-white p-5">
      <View className="mb-6">
        <Text className="text-2xl font-bold text-gray-800 mb-2">
          Smart Learning Test
        </Text>
        <Text className="text-gray-600 mb-2">
          Learning language: {currentLanguage}
        </Text>
        <Text className="text-gray-600 mb-4">
          • <Text className="font-semibold">Click any word/phrase</Text>: SmartDictionary opens, background color shows learning progress
        </Text>
      </View>

      {/* Interactive text using SmartTokenizedText utility */}
      <View className="bg-gray-50 p-4 rounded-lg mb-6">
        <Text className="text-lg font-semibold mb-3 text-gray-800">
          Interactive Text (Using SmartToken Utility):
        </Text>
        <SmartTokenizedText
          text={SAMPLE_TEXT}
          userId={userId}
          languageCode={currentLanguage}
          onTokenClick={handleTokenClickCallback}
          tokenizeFunction={tokenizeTextSimple}
          fontSize={16}
        />
      </View>

      {/* Show tokenization breakdown */}
      <View className="bg-green-50 p-4 rounded-lg mb-6">
        <Text className="text-lg font-semibold mb-3 text-gray-800">
          Tokenization Breakdown:
        </Text>
        <Text className="text-gray-600 mb-2">
          The text is broken down into these natural units:
        </Text>
        <View className="flex-row flex-wrap">
          {tokenizeTextSimple(SAMPLE_TEXT).map((token, index) => (
            <View key={index} className="bg-white border border-gray-300 rounded px-2 py-1 mr-2 mb-2">
              <Text className="text-sm text-gray-800">{token}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Standalone SmartDictionary example */}
      <View className="bg-blue-50 p-4 rounded-lg mb-6">
        <Text className="text-lg font-semibold mb-3 text-gray-800">
          Standalone SmartDictionary:
        </Text>
        <Text className="text-gray-600 mb-3">
          These don't track learning progress, just dictionary lookup:
        </Text>
        <View className="flex-row flex-wrap">
      <SmartDictionary word="你好" />
          <Text className="text-base mr-2"> - </Text>
          <SmartDictionary word="世界" />
          <Text className="text-base mr-2"> - </Text>
          <SmartDictionary word="学习" />
        </View>
      </View>

      {/* Legend */}
      <View className="bg-purple-50 p-4 rounded-lg mb-6">
        <Text className="text-lg font-semibold mb-3 text-gray-800">
          Learning Progress Colors:
        </Text>
        <View className="space-y-2">
          <View className="flex-row items-center">
            <View className="bg-transparent border border-gray-300 p-2 rounded mr-3">
              <Text className="text-sm">Untracked</Text>
            </View>
            <Text className="text-gray-600">Haven't clicked yet (clean white background)</Text>
          </View>
          <View className="flex-row items-center">
            <View className="bg-yellow-100 p-2 rounded mr-3">
              <Text className="text-sm">Learning</Text>
            </View>
            <Text className="text-gray-600">Clicked 1+ times, actively learning</Text>
          </View>
          <View className="flex-row items-center">
            <View className="bg-transparent border border-gray-300 p-2 rounded mr-3">
              <Text className="text-sm">Mastered</Text>
            </View>
            <Text className="text-gray-600">Learned through system (clean white background)</Text>
          </View>
          <View className="flex-row items-center">
            <View className="bg-gray-200 p-2 rounded mr-3">
              <Text className="text-sm">Loading</Text>
            </View>
            <Text className="text-gray-600">Currently updating progress</Text>
          </View>
        </View>
      </View>

      {/* Recent tracking activity */}
      {recentClicks.length > 0 && (
        <View className="bg-gray-50 p-4 rounded-lg">
          <Text className="text-lg font-semibold mb-3 text-gray-800">
            Recent Learning Activity:
          </Text>
          {recentClicks.map((click, index) => (
            <View key={index} className="flex-row justify-between items-center py-2 border-b border-gray-200">
              <Text className="text-gray-800 font-medium">{click.text}</Text>
              <View className="flex-row space-x-3">
                <Text className="text-xs text-gray-600">
                  {click.status}
                </Text>
                <Text className="text-xs text-gray-600">
                  {click.click_count} clicks
                </Text>
                <Text className="text-xs text-gray-600">
                  {click.mastery_score}% mastery
                </Text>
              </View>
            </View>
          ))}
    </View>
      )}
    </ScrollView>
  );
}

