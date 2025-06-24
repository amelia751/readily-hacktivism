import { Languages, Volume2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface Message {
  id: string;
  text: string;
  translation: string;
  sender: 'me' | 'other';
  timestamp: string;
  language: string;
}

interface ChatBubbleProps {
  message: Message;
  onWordPress: (word: string) => void;
}

export default function ChatBubble({ message, onWordPress }: ChatBubbleProps) {
  const [showTranslation, setShowTranslation] = useState(false);
  const isMe = message.sender === 'me';

  const renderClickableText = (text: string) => {
    const words = text.split(' ');
    return (
      <Text style={[styles.messageText, { color: isMe ? 'white' : '#111827' }]}>
        {words.map((word, index) => (
          <Text key={index}>
            <TouchableOpacity onPress={() => onWordPress(word)}>
              <Text style={[styles.clickableWord, { color: isMe ? 'white' : '#111827' }]}>
                {word}
              </Text>
            </TouchableOpacity>
            {index < words.length - 1 ? ' ' : ''}
          </Text>
        ))}
      </Text>
    );
  };

  return (
    <View style={[styles.container, isMe ? styles.myMessage : styles.otherMessage]}>
      <View style={[styles.bubble, isMe ? styles.myBubble : styles.otherBubble]}>
        {renderClickableText(message.text)}
        
        {showTranslation && (
          <View style={[styles.translation, isMe ? styles.myTranslation : styles.otherTranslation]}>
            <Text style={[styles.translationText, { color: isMe ? '#c7d2fe' : '#6b7280' }]}>
              {message.translation}
            </Text>
          </View>
        )}
        
        <View style={styles.messageFooter}>
          <Text style={[styles.timestamp, { color: isMe ? '#c7d2fe' : '#6b7280' }]}>
            {message.timestamp}
          </Text>
          
          <View style={styles.actions}>
            <TouchableOpacity 
              onPress={() => setShowTranslation(!showTranslation)}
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
  messageText: {
    fontSize: 16,
    fontFamily: 'Inter-Regular',
  },
  clickableWord: {
    textDecorationLine: 'underline',
  },
  translation: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
  },
  myTranslation: {
    borderTopColor: '#6366f1',
  },
  otherTranslation: {
    borderTopColor: '#d1d5db',
  },
  translationText: {
    fontSize: 14,
    fontStyle: 'italic',
    fontFamily: 'Inter-Regular',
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