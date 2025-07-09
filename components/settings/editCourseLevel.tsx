import { LEARN_LANGUAGES } from '@/constants/learnLanguages';
import { useUpdateCourseLevel, useUser } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, Text, TouchableOpacity, View } from 'react-native';

const LEVELS = [
  "A1: I'm new to the language.",
  "A2: I know some common words.",
  "B1: I can have basic conversations.",
  "B2: I can talk about various topics.",
  "C1: I can discuss most topics.",
  "C2: I can express myself fluently.",
];

interface EditCourseLevelProps {
  visible: boolean;
  onClose: () => void;
  course: any;
  onCourseUpdated: () => void;
}

export default function EditCourseLevel({
  visible,
  onClose,
  course,
  onCourseUpdated,
}: EditCourseLevelProps) {
  const [selectedLevel, setSelectedLevel] = useState(course?.level || 0);
  const { data: user } = useUser();
  const updateCourseLevelMutation = useUpdateCourseLevel();

  const handleSave = async () => {
    if (!course || !user?.id) return;

    try {
      await updateCourseLevelMutation.mutateAsync({
        courseId: course.$id,
        level: selectedLevel,
        userId: user.id
      });

      onCourseUpdated();
      onClose();
    } catch (error) {
      console.error('Failed to update course level:', error);
    }
  };

  const language = LEARN_LANGUAGES.find(lang => lang.code === course?.learn_lang);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: 'white', borderRadius: 20, padding: 24, width: '90%', maxWidth: 400 }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937' }}>Edit Course Level</Text>
            <TouchableOpacity onPress={onClose} disabled={updateCourseLevelMutation.isPending}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Course Info */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, padding: 16, backgroundColor: '#f9fafb', borderRadius: 12 }}>
            {language && (
              <Image 
                source={{ uri: language.flag }} 
                style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12 }}
              />
            )}
            <View>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#1f2937' }}>
                {language?.label || course?.learn_lang}
              </Text>
              <Text style={{ fontSize: 14, color: '#6b7280' }}>
                Current Level: {LEVELS[course?.level]?.split(':')[0] || 'A1'}
              </Text>
            </View>
          </View>

          {/* Level Selection */}
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#1f2937', marginBottom: 12 }}>
            Select New Level
          </Text>
          
          <View style={{ marginBottom: 24 }}>
            {LEVELS.map((level, index) => (
              <TouchableOpacity
                key={index}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: 16,
                  backgroundColor: selectedLevel === index ? '#F3F1FF' : '#ffffff',
                  borderWidth: 1,
                  borderColor: selectedLevel === index ? '#6366f1' : '#d1d5db',
                  borderRadius: 12,
                  marginBottom: 8,
                }}
                onPress={() => setSelectedLevel(index)}
                disabled={updateCourseLevelMutation.isPending}
              >
                <Text style={{
                  fontSize: 17,
                  color: selectedLevel === index ? '#6366f1' : '#374151',
                  fontWeight: selectedLevel === index ? '600' : '400',
                  flex: 1
                }}>
                  {level}
                </Text>
                {selectedLevel === index && (
                  <Ionicons name="checkmark-circle" size={24} color="#6366f1" />
                )}
              </TouchableOpacity>
            ))}
          </View>

          {/* Action Buttons */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: '#f8fafc',
                borderWidth: 1,
                borderColor: '#e2e8f0',
                borderRadius: 12,
                alignItems: 'center',
              }}
              onPress={onClose}
              disabled={updateCourseLevelMutation.isPending}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#64748b' }}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: '#4f46e5',
                borderRadius: 12,
                alignItems: 'center',
                elevation: 6,
                opacity: updateCourseLevelMutation.isPending ? 0.7 : 1,
              }}
              onPress={handleSave}
              disabled={updateCourseLevelMutation.isPending}
            >
              {updateCourseLevelMutation.isPending ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={{ fontSize: 16, fontWeight: '600', color: 'white' }}>Save Changes</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
} 