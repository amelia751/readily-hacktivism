import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { useCourse, useUpdateUserProfile, useUser } from '@/lib/queries';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useState } from 'react';
import { ActivityIndicator, Image, Modal, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import i18n from 'i18next';

interface EditLanguageInstructionProps {
  visible: boolean;
  onClose: () => void;
}

export default function EditLanguageInstruction({
  visible,
  onClose,
}: EditLanguageInstructionProps) {
  const { data: user } = useUser();
  const { data: course } = useCourse();
  const updateUserProfileMutation = useUpdateUserProfile();
  const [selectedLanguage, setSelectedLanguage] = useState(course?.current_instruct || 'en');

  const handleSave = async () => {
    if (!user?.id || selectedLanguage === course?.current_instruct) {
      onClose();
      return;
    }

    try {
      await updateUserProfileMutation.mutateAsync({
        userId: user.id,
        updates: { current_instruct: selectedLanguage }
      });
      
      // Sync language change with i18n and AsyncStorage
      await AsyncStorage.setItem('language', selectedLanguage);
      await i18n.changeLanguage(selectedLanguage);
      
      onClose();
    } catch (error) {
      console.error('Failed to update language of instruction:', error);
    }
  };

  const handleClose = () => {
    setSelectedLanguage(course?.current_instruct || 'en');
    onClose();
  };

  const hasChanges = selectedLanguage !== course?.current_instruct;
  const currentLanguage = NATIVE_LANGUAGES.find(lang => lang.code === course?.current_instruct);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ backgroundColor: 'white', borderRadius: 20, padding: 24, width: '90%', maxWidth: 400, maxHeight: '80%' }}>
          {/* Header */}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <Text style={{ fontSize: 20, fontWeight: 'bold', color: '#1f2937' }}>Language of Instruction</Text>
            <TouchableOpacity onPress={handleClose} disabled={updateUserProfileMutation.isPending}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
          </View>

          {/* Current Language Info */}
          <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 24, padding: 16, backgroundColor: '#f9fafb', borderRadius: 12 }}>
            {currentLanguage && (
              <Image 
                source={{ uri: currentLanguage.flag }} 
                style={{ width: 40, height: 40, borderRadius: 20, marginRight: 12 }}
              />
            )}
            <View>
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#1f2937' }}>
                Current: {currentLanguage?.label || 'English'}
              </Text>
              <Text style={{ fontSize: 14, color: '#6b7280' }}>
                Language used for app interface and instructions
              </Text>
            </View>
          </View>

          {/* Description */}
          <Text style={{ fontSize: 14, color: '#6b7280', marginBottom: 16, lineHeight: 20 }}>
            Choose the language you're most comfortable with for learning. This will be used for all app instructions and interface elements.
          </Text>

          {/* Language Selection */}
          <Text style={{ fontSize: 16, fontWeight: '600', color: '#1f2937', marginBottom: 12 }}>
            Select New Language
          </Text>
          
          <ScrollView style={{ maxHeight: 300, marginBottom: 24 }} showsVerticalScrollIndicator={false}>
            {NATIVE_LANGUAGES.map(lang => (
              <TouchableOpacity
                key={lang.code}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  padding: 16,
                  backgroundColor: selectedLanguage === lang.code ? '#F3F1FF' : '#ffffff',
                  borderWidth: 1,
                  borderColor: selectedLanguage === lang.code ? '#6366f1' : '#e5e7eb',
                  borderRadius: 12,
                  marginBottom: 8,
                }}
                onPress={() => setSelectedLanguage(lang.code)}
                disabled={updateUserProfileMutation.isPending}
              >
                <Image 
                  source={{ uri: lang.flag }} 
                  style={{ width: 32, height: 32, borderRadius: 16, marginRight: 12 }}
                />
                <Text style={{
                  fontSize: 17,
                  color: selectedLanguage === lang.code ? '#6366f1' : '#374151',
                  fontWeight: selectedLanguage === lang.code ? '600' : '400',
                  flex: 1
                }}>
                  {lang.label}
                </Text>
                {selectedLanguage === lang.code && (
                  <Ionicons name="checkmark-circle" size={24} color="#6366f1" />
                )}
              </TouchableOpacity>
            ))}
          </ScrollView>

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
              onPress={handleClose}
              disabled={updateUserProfileMutation.isPending}
            >
              <Text style={{ fontSize: 16, fontWeight: '600', color: '#64748b' }}>Cancel</Text>
            </TouchableOpacity>
            
            <TouchableOpacity
              style={{
                flex: 1,
                paddingVertical: 14,
                paddingHorizontal: 20,
                backgroundColor: hasChanges ? '#4f46e5' : '#e5e7eb',
                borderRadius: 12,
                alignItems: 'center',
                elevation: hasChanges ? 6 : 0,
                opacity: updateUserProfileMutation.isPending ? 0.7 : 1,
              }}
              onPress={handleSave}
              disabled={updateUserProfileMutation.isPending || !hasChanges}
            >
              {updateUserProfileMutation.isPending ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: hasChanges ? 'white' : '#9ca3af' 
                }}>
                  {hasChanges ? 'Save Changes' : 'No Changes'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
} 