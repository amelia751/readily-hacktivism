import { BookOpen, Star, Volume2, X } from 'lucide-react-native';
import { Modal, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

interface WordModalProps {
  word: { word: string; definition: string; pronunciation: string } | null;
  visible: boolean;
  onClose: () => void;
}

export default function WordModal({ word, visible, onClose }: WordModalProps) {
  if (!word) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable 
        style={styles.overlay}
        onPress={onClose}
      >
        <Pressable 
          style={styles.modal}
          onPress={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <View style={styles.header}>
            <View style={styles.titleContainer}>
              <BookOpen size={20} color="#4f46e5" strokeWidth={2} />
              <Text style={styles.title}>{word.word}</Text>
            </View>
            <TouchableOpacity onPress={onClose}>
              <X size={20} color="#6b7280" strokeWidth={2} />
            </TouchableOpacity>
          </View>

          {/* Pronunciation */}
          <View style={styles.pronunciationContainer}>
            <TouchableOpacity style={styles.pronunciationButton}>
              <Volume2 size={16} color="#6b7280" strokeWidth={2} />
              <Text style={styles.pronunciation}>{word.pronunciation}</Text>
            </TouchableOpacity>
          </View>

          {/* Definition */}
          <View style={styles.definitionContainer}>
            <Text style={styles.definitionLabel}>Definition</Text>
            <Text style={styles.definition}>{word.definition}</Text>
          </View>

          {/* Actions */}
          <View style={styles.actions}>
            <TouchableOpacity style={styles.saveButton}>
              <Star size={16} color="#6b7280" strokeWidth={2} />
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
            
            <TouchableOpacity style={styles.practiceButton}>
              <Text style={styles.practiceButtonText}>Practice</Text>
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#111827',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 8,
    fontFamily: 'Inter-Bold',
  },
  pronunciationContainer: {
    marginBottom: 16,
  },
  pronunciationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  pronunciation: {
    color: '#374151',
    marginLeft: 8,
    fontFamily: 'Inter-Regular',
  },
  definitionContainer: {
    marginBottom: 24,
  },
  definitionLabel: {
    color: '#6b7280',
    fontSize: 14,
    marginBottom: 8,
    fontFamily: 'Inter-Medium',
  },
  definition: {
    color: '#111827',
    fontSize: 16,
    lineHeight: 24,
    fontFamily: 'Inter-Regular',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  saveButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  saveButtonText: {
    color: '#374151',
    marginLeft: 8,
    fontFamily: 'Inter-Medium',
  },
  practiceButton: {
    backgroundColor: '#4f46e5',
    paddingHorizontal: 24,
    paddingVertical: 8,
    borderRadius: 8,
  },
  practiceButtonText: {
    color: 'white',
    fontFamily: 'Inter-Medium',
  },
});