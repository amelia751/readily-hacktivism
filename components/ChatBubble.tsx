import { Asterisk, Bookmark, Languages, Volume2 } from 'lucide-react-native';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { useCourse } from '../lib/queries';
import { SmartTokenizedText } from '../utils/smartToken';
import { CalculatedTokenData, getCurrentUserId } from '../utils/tokenTracking';

interface Message {
  id: string;
  text: string;
  translation: string;
  tokens?: string[];
  clickableTokens?: string[];
  staticTokens?: string[];
  sender: 'me' | 'other';
  timestamp: string;
  language: string;
  have_read?: boolean;
  isLastMessage?: boolean;
  audioID?: string[]; // For roleplay messages
  saved?: boolean; // For bookmark functionality
  // Grammar feedback fields
  originalUserMessage?: string;
  grammarFeedback?: string;
  hasGrammarIssues?: boolean;
}

interface ChatBubbleProps {
  message: Message;
  onWordPress?: (word: string) => void; // Make optional since we're using SmartToken
  onAudioPress?: (messageId: string, audioIds: string[]) => void; // For roleplay audio
  isPlayingAudio?: boolean; // To show audio playing state
  isRoleplayChat?: boolean; // To show voice button only in roleplay
  onBookmarkPress?: (messageId: string, currentSaved: boolean) => void; // For bookmark functionality
  onFeedbackToggle?: (messageId: string) => void; // For grammar feedback toggle
  isFeedbackExpanded?: boolean; // Whether feedback is expanded
}

// List of common punctuation in many languages
const PUNCTUATION_SET = new Set([
  '.', ',', '!', '?', ';', ':', '…', '—', '-', '–', '(', ')', '[', ']', '{', '}', '"', '\'', '"', '"', '‘', '’', '«', '»', '‹', '›', '„', '‟', '‚', '‛', '。', '，', '！', '？', '；', '：', '、', '《', '》', '〈', '〉', '「', '」', '『', '』', '【', '】', '〜', '·', '•', '‧', '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', '﹙', '﹚', '﹛', '﹜', '﹝', '﹞', '﹟', '﹠', '﹡', '﹢', '﹣', '﹤', '﹥', '﹦', '﹨', '﹩', '﹪', '﹫', '￥', '€', '£', '¥', '₩', '₽', '₺', '₪', '₫', '₴', '₦', '₲', '₵', '₡', '₢', '₠', '₣', '₤', '₧', '₨', '₯', '₰', '₱', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '₹', '₠', '₡', '₢', '₣', '₤', '₥', '₦', '₧', '₨', '₩', '₪', '₫', '₭', '₮', '₯', '₰', '₱', '₲', '₳', '₴', '₵', '₸', '₺', '₼', '₽', '₾', '₿', '¡', '¿', '/', '\\', '|', '@', '#', '$', '%', '^', '&', '*', '_', '=', '+', '<', '>', '~', '`'
]);

// Opening punctuation marks that should have no space after them
const OPENING_MARKS = new Set([
  '¿', '¡',      // Inverted marks (Spanish)
  '"', '\'',     // Basic quotes  
  '"', '‘',      // Smart quotes opening
  '«', '‹',      // Guillemets opening
  '„', '‚',      // Low quotes opening
  '(', '[', '{', // Parentheses and brackets
  '《', '〈',    // Chinese angle brackets opening
  '「', '『', '【', // Japanese brackets opening
  '﹙', '﹛', '﹝'  // Small form variants opening
]);

// CJK punctuation that needs minimal spacing (Chinese, Japanese, Korean)
const CJK_PUNCTUATION_SET = new Set([
  '。', '，', '！', '？', '；', '：',  // Chinese punctuation
  '、', '…', '—', '–', '〜',         // Chinese punctuation continued
  '「', '」', '『', '』', '【', '】', // Japanese brackets
  '《', '》', '〈', '〉',             // Chinese angle brackets
  '﹏', '﹑', '﹔', '﹕', '﹖', '﹗', // Small form punctuation
  '﹙', '﹚', '﹛', '﹜', '﹝', '﹞'   // Small form brackets
]);

export default function ChatBubble({ 
  message, 
  onWordPress, 
  onAudioPress, 
  isPlayingAudio, 
  isRoleplayChat, 
  onBookmarkPress,
  onFeedbackToggle,
  isFeedbackExpanded 
}: ChatBubbleProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const [userId, setUserId] = useState<string>('');
  const [recentTokenClicks, setRecentTokenClicks] = useState<CalculatedTokenData[]>([]);
  const isMe = message.sender === 'me';

  // Animation values
  const animatedScale = useSharedValue(0);
  const animatedOpacity = useSharedValue(0);

  // Get course data for current language
  const { data: course = {} } = useCourse();
  const currentLanguage = course.current_learn || '';

  // Animate feedback expansion/collapse
  useEffect(() => {
    if (isFeedbackExpanded) {
      animatedScale.value = withTiming(1, { duration: 250 });
      animatedOpacity.value = withTiming(1, { duration: 250 });
    } else {
      animatedScale.value = withTiming(0, { duration: 200 });
      animatedOpacity.value = withTiming(0, { duration: 150 });
    }
  }, [isFeedbackExpanded]);

  // Animated styles
  const animatedFeedbackStyle = useAnimatedStyle(() => {
    return {
      maxHeight: animatedScale.value * 150, // 0 when collapsed, 150px when expanded
      opacity: animatedOpacity.value,
      transform: [
        { scale: animatedScale.value },
        { translateX: (1 - animatedScale.value) * 30 }, // Slide from right
        { translateY: (1 - animatedScale.value) * -15 }, // Slide from top
      ],
    };
  });

  // Get current user ID for token tracking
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

  // Handle token click callback for learning progress
  const handleTokenClickCallback = (tokenData: CalculatedTokenData) => {
    setRecentTokenClicks(prev => [tokenData, ...prev.slice(0, 4)]); // Keep last 5 clicks
    console.log('Chat token learning progress:', tokenData);
  };

  const renderTokenizedText = (tokens: string[] | undefined, clickableTokens: string[] | undefined, staticTokens: string[] | undefined, fallbackText: string) => {
    // If we have tokens, use them for proper token display
    if (tokens && tokens.length > 0 && clickableTokens && staticTokens && fallbackText !== 'Translating...') {
      if (userId && currentLanguage) {
        // Use SmartTokenizedText with a custom tokenizer that preserves the original tokens
        const customTokenizer = (text: string): string[] => {
          // Return the original tokens instead of re-tokenizing
          return tokens;
        };

        // Build text for display (but we'll use the original tokens for tokenization)
        const textWithSpaces = tokens.map((token, index) => {
            const isPunctuation = PUNCTUATION_SET.has(token);
          const isOpeningMark = OPENING_MARKS.has(token);
            const prevToken = index > 0 ? tokens[index - 1] : null;
          const nextToken = index < tokens.length - 1 ? tokens[index + 1] : null;
          
          // Add space before token if needed
          let prefix = '';
          if (index > 0 && !isPunctuation && (!prevToken || !OPENING_MARKS.has(prevToken))) {
            prefix = ' ';
          }
          
          // Add space after punctuation if needed
          let suffix = '';
          if (isPunctuation && !isOpeningMark && nextToken && !PUNCTUATION_SET.has(nextToken)) {
            const isCJKPunctuation = CJK_PUNCTUATION_SET.has(token);
            suffix = isCJKPunctuation ? '' : ' '; // No space after CJK punctuation
          }
          
          return prefix + token + suffix;
        }).join('');

              return (
          <SmartTokenizedText
            text={textWithSpaces}
            userId={userId}
            languageCode={currentLanguage}
            onTokenClick={handleTokenClickCallback}
            tokenizeFunction={customTokenizer}
            fontSize={16}
            fontFamily="Inter-Regular"
            textStyle={{ lineHeight: 16 * 1.35, color: '#111827' }}
            containerStyle={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline' }}
            preventOrphanPunctuation={true}
          />
              );
            } else {
        // Fallback for when userId is not loaded yet
        const textWithSpaces = tokens.map((token, index) => {
          const isPunctuation = PUNCTUATION_SET.has(token);
          const isOpeningMark = OPENING_MARKS.has(token);
          const prevToken = index > 0 ? tokens[index - 1] : null;
          const nextToken = index < tokens.length - 1 ? tokens[index + 1] : null;
          
          // Add space before token if needed
          let prefix = '';
          if (index > 0 && !isPunctuation && (!prevToken || !OPENING_MARKS.has(prevToken))) {
            prefix = ' ';
          }
          
          // Add space after punctuation if needed
          let suffix = '';
          if (isPunctuation && !isOpeningMark && nextToken && !PUNCTUATION_SET.has(nextToken)) {
            const isCJKPunctuation = CJK_PUNCTUATION_SET.has(token);
            suffix = isCJKPunctuation ? '' : ' '; // No space after CJK punctuation
          }
          
          return prefix + token + suffix;
        }).join('');

              return (
                  <Text style={[styles.messageText, { color: '#111827' }]}>
            {textWithSpaces}
                  </Text>
              );
            }
    }

    // For "Translating..." or fallback, show plain text without underlines
    return (
      <Text style={[styles.messageText, { color: '#111827' }]}>
        {fallbackText}
      </Text>
    );
  };

  return (
    <View style={[styles.container, isMe ? styles.myMessage : styles.otherMessage]}>
      {/* User messages with grammar feedback - asterisk on the left */}
      {isMe ? (
        <View style={styles.myMessageWithAsterisk}>
                     {/* Grammar feedback asterisk button - positioned on the left */}
           {message.hasGrammarIssues && onFeedbackToggle && (
             <TouchableOpacity 
               onPress={() => onFeedbackToggle(message.id)}
               style={[
                 styles.asteriskButton, 
                 isFeedbackExpanded ? styles.asteriskButtonExpanded : styles.asteriskButtonCollapsed
               ]}
               activeOpacity={1}
             >
               <Asterisk 
                 size={10} 
                 color={isFeedbackExpanded ? "#ffffff" : "#4f46e5"} 
                 strokeWidth={2} 
               />
             </TouchableOpacity>
           )}
          
          {/* Chat bubble */}
          <View style={[styles.bubble, styles.myBubble, { flex: 1 }]}>
            {/* Main text: Translation (target language for learning) with proper token styling */}
            <View style={styles.mainMessage}>
              {renderTokenizedText(message.tokens, message.clickableTokens, message.staticTokens, message.translation)}
            </View>
            
            {/* Secondary text: Original message (shown when toggled) */}
            {showOriginal && (
              <View style={[styles.originalMessage, styles.myOriginal]}>
                <Text style={[styles.originalText, { color: '#6b7280' }]}>
                  {message.text}
                </Text>
              </View>
            )}
            
            <View style={styles.messageFooter}>
              <Text style={[styles.timestamp, { color: '#6b7280' }]}>
                {message.timestamp}
              </Text>
              
              <View style={styles.actions}>
                {/* Bookmark button */}
                {onBookmarkPress && (
                  <TouchableOpacity 
                    onPress={() => onBookmarkPress(message.id, message.saved || false)}
                    style={styles.actionButton}
                  >
                    <Bookmark 
                      size={14} 
                      color={message.saved ? "#facc15" : "#6b7280"} 
                      fill={message.saved ? "#facc15" : "none"}
                      strokeWidth={2} 
                    />
                  </TouchableOpacity>
                )}
                
                {/* Voice button for roleplay messages with audio */}
                {isRoleplayChat && message.audioID && message.audioID.length > 0 && onAudioPress && (
                  <TouchableOpacity 
                    onPress={() => onAudioPress(message.id, message.audioID!)}
                    style={[styles.actionButton, { opacity: isPlayingAudio ? 0.6 : 1 }]}
                  >
                    <Volume2 
                      size={14} 
                      color={isPlayingAudio ? "#4f46e5" : "#6b7280"} 
                      strokeWidth={2} 
                    />
                  </TouchableOpacity>
                )}
                
                {/* Language toggle button */}
                <TouchableOpacity 
                  onPress={() => setShowOriginal(!showOriginal)}
                  style={styles.actionButton}
                >
                  <Languages size={14} color="#6b7280" strokeWidth={2} />
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      ) : (
        /* AI messages - normal layout */
        <View style={[styles.bubble, styles.otherBubble]}>
          {/* Main text: Translation (target language for learning) with proper token styling */}
          <View style={styles.mainMessage}>
            {renderTokenizedText(message.tokens, message.clickableTokens, message.staticTokens, message.translation)}
          </View>
          
          {/* Secondary text: Original message (shown when toggled) */}
          {showOriginal && (
            <View style={[styles.originalMessage, styles.otherOriginal]}>
              <Text style={[styles.originalText, { color: '#6b7280' }]}>
                {message.text}
              </Text>
            </View>
          )}
          
          <View style={styles.messageFooter}>
            <Text style={[styles.timestamp, { color: '#6b7280' }]}>
              {message.timestamp}
            </Text>
            
            <View style={styles.actions}>
              {/* Bookmark button */}
              {onBookmarkPress && (
                <TouchableOpacity 
                  onPress={() => onBookmarkPress(message.id, message.saved || false)}
                  style={styles.actionButton}
                >
                  <Bookmark 
                    size={14} 
                    color={message.saved ? "#facc15" : "#6b7280"} 
                    fill={message.saved ? "#facc15" : "none"}
                    strokeWidth={2} 
                  />
                </TouchableOpacity>
              )}
              
              {/* Voice button for roleplay messages with audio */}
              {isRoleplayChat && message.audioID && message.audioID.length > 0 && onAudioPress && (
                <TouchableOpacity 
                  onPress={() => onAudioPress(message.id, message.audioID!)}
                  style={[styles.actionButton, { opacity: isPlayingAudio ? 0.6 : 1 }]}
                >
                  <Volume2 
                    size={14} 
                    color={isPlayingAudio ? "#4f46e5" : "#6b7280"} 
                    strokeWidth={2} 
                  />
                </TouchableOpacity>
              )}
              
              {/* Language toggle button */}
              <TouchableOpacity 
                onPress={() => setShowOriginal(!showOriginal)}
                style={styles.actionButton}
              >
                <Languages size={14} color="#6b7280" strokeWidth={2} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
      
      {/* Grammar feedback section - collapsible with animation */}
      {message.sender === 'me' && message.hasGrammarIssues && (
        <Animated.View style={[styles.feedbackContainer, animatedFeedbackStyle]}>
          <View style={styles.feedbackBubble}>
            <Text style={styles.originalUserMessageText}>{message.originalUserMessage}</Text>
            <View style={styles.feedbackDivider} />
            <Text style={styles.feedbackText}>{message.grammarFeedback}</Text>
          </View>
        </Animated.View>
      )}
      
      {/* Read status indicator for sent messages - outside the bubble */}
      {isMe && message.isLastMessage && (
        <View style={{ alignItems: 'flex-end', marginTop: 4 }}>
          <Text style={{ fontSize: 11, color: '#4b5563', fontFamily: 'Inter-Regular' }}>
            {message.have_read ? 'Read' : 'Sent'}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  myMessage: {
    alignItems: 'flex-end',
  },
  otherMessage: {
    alignItems: 'flex-start',
  },
  myMessageWithAsterisk: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 8,
  },
  asteriskButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  asteriskButtonExpanded: {
    backgroundColor: '#4f46e5', // indigo-600
  },
  asteriskButtonCollapsed: {
    backgroundColor: '#f8fafc', // slate-50
  },
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  myBubble: {
    backgroundColor: '#f9fafb',
  },
  otherBubble: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  mainMessage: {
    // Main translated text for language learning
  },
  messageText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 23,
  },
  clickableWord: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 23,
    textDecorationLine: 'underline',
    paddingVertical: 2,
    paddingHorizontal: 1,
  },
  staticWord: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 23,
    // No underline for static tokens (punctuation and foreign words)
  },
  originalMessage: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  myOriginal: {
    borderTopColor: '#d1d5db',
  },
  otherOriginal: {
    borderTopColor: '#d1d5db',
  },
  originalText: {
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
    opacity: 0.8,
  },
  messageFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  timestamp: {
    fontSize: 12,
    fontFamily: 'Inter-Regular',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: 12,
  },
  actionButton: {
    marginLeft: 8,
  },
  feedbackContainer: {
    marginTop: 8,
    marginLeft: 28, // Offset to align with chat bubble (20px button + 8px gap)
    overflow: 'hidden', // Needed for smooth animation
  },
  feedbackBubble: {
    backgroundColor: '#eef2ff', // indigo-50
    borderRadius: 12,
    padding: 12,
  },
  feedbackLabel: {
    fontSize: 14,
    fontFamily: 'Inter-Regular',
    fontWeight: 'bold',
    color: '#4338ca', // Indigo color
  },
  originalUserMessageText: {
    fontSize: 13, // Reduced from 14
    fontFamily: 'Inter-Regular',
    color: '#4f46e5', // indigo-600
    lineHeight: 18,
  },
  feedbackDivider: {
    height: 1,
    backgroundColor: '#4f46e5', // indigo-600
    marginVertical: 8,
  },
  feedbackText: {
    fontSize: 13, // Reduced from 14
    fontFamily: 'Inter-Regular',
    color: '#4f46e5', // indigo-600
    lineHeight: 18,
  },
});