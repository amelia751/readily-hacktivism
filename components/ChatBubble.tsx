import { Languages, Volume2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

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
}

interface ChatBubbleProps {
  message: Message;
  onWordPress: (word: string) => void;
}

export default function ChatBubble({ message, onWordPress }: ChatBubbleProps) {
  const [showOriginal, setShowOriginal] = useState(false);
  const isMe = message.sender === 'me';

  const renderTokenizedText = (tokens: string[] | undefined, clickableTokens: string[] | undefined, staticTokens: string[] | undefined, fallbackText: string) => {
    // If we have tokens, use them for proper token display
    if (tokens && tokens.length > 0 && clickableTokens && staticTokens && fallbackText !== 'Translating...') {
      return (
        <Text style={[styles.messageText, { color: isMe ? 'white' : '#111827' }]}>
          {tokens.map((token, index) => {
            const isClickable = clickableTokens.includes(token);
            const isStatic = staticTokens.includes(token);
            
            if (isClickable) {
              // Clickable token - underlined and interactive
              return (
                <TouchableOpacity key={index} onPress={() => onWordPress(token)}>
                  <Text style={[styles.clickableWord, { color: isMe ? 'white' : '#111827' }]}>
                    {token}
                  </Text>
                </TouchableOpacity>
              );
            } else if (isStatic) {
              // Static token - not underlined, not interactive
              return (
                <Text key={index} style={[styles.staticWord, { color: isMe ? 'white' : '#111827' }]}>
                  {token}
                </Text>
              );
            } else {
              // Default token display
              return (
                <Text key={index} style={[styles.messageText, { color: isMe ? 'white' : '#111827' }]}>
                  {token}
                </Text>
              );
            }
          })}
        </Text>
      );
    }

    // For "Translating..." or fallback, show plain text without underlines
    return (
      <Text style={[styles.messageText, { color: isMe ? 'white' : '#111827' }]}>
        {fallbackText}
      </Text>
    );
  };

  return (
    <View style={[styles.container, isMe ? styles.myMessage : styles.otherMessage]}>
      <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}>
        {/* Main text: Translation (target language for learning) with proper token styling */}
        <View style={styles.mainMessage}>
          {renderTokenizedText(message.tokens, message.clickableTokens, message.staticTokens, message.translation)}
        </View>
        
        {/* Secondary text: Original message (shown when toggled) */}
        {showOriginal && (
          <View style={[styles.originalMessage, isMe ? styles.myOriginal : styles.otherOriginal]}>
            <Text style={[styles.originalText, { color: isMe ? '#c7d2fe' : '#6b7280' }]}>
              {message.text}
            </Text>
          </View>
        )}
        
        <View style={styles.messageFooter}>
          <Text style={[styles.timestamp, { color: isMe ? '#c7d2fe' : '#6b7280' }]}>
            {message.timestamp}
          </Text>
          
          <View style={styles.actions}>
            <TouchableOpacity 
              onPress={() => setShowOriginal(!showOriginal)}
              style={styles.actionButton}
            >
              <Languages size={14} color={isMe ? '#c7d2fe' : '#6b7280'} strokeWidth={2} />
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.actionButton}>
              <Volume2 size={14} color={isMe ? '#c7d2fe' : '#6b7280'} strokeWidth={2} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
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
  bubble: {
    maxWidth: '80%',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  myBubble: {
    backgroundColor: '#4f46e5',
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
    lineHeight: 22,
  },
  clickableWord: {
    textDecorationLine: 'underline',
  },
  staticWord: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
    lineHeight: 22,
    // No underline for static tokens (punctuation and foreign words)
  },
  originalMessage: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  myOriginal: {
    borderTopColor: '#6366f1',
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
});