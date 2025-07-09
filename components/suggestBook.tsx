import CustomAlert from '@/components/ui/CustomAlert';
import { databases, getCurrentUser } from '@/lib/appwrite';
import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Keyboard, Modal, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { ID } from 'react-native-appwrite';

const SUGGEST_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_BOOK_SUGGEST_COLLECTION_ID!;
const READ_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_READ_DATABASE_ID!;

interface FormData {
  book_title: string;
  book_author: string;
  book_link: string;
}

interface SuggestBookModalProps {
  visible: boolean;
  onClose: () => void;
}

export default function SuggestBookModal({ visible, onClose }: SuggestBookModalProps) {
  const [formData, setFormData] = useState<FormData>({
    book_title: '',
    book_author: '',
    book_link: ''
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showAlert, setShowAlert] = useState(false);
  const [alertConfig, setAlertConfig] = useState<{
    title: string;
    text: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>({
    title: '',
    text: '',
    type: 'info'
  });

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    
    if (!formData.book_title.trim()) {
      newErrors.book_title = 'Book title is required';
    }
    
    if (!formData.book_author.trim()) {
      newErrors.book_author = 'Author name is required';
    }
    
    if (formData.book_link && !formData.book_link.startsWith('http')) {
      newErrors.book_link = 'Please enter a valid URL starting with http:// or https://';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;
    
    Keyboard.dismiss();
    setIsSubmitting(true);
    
    try {
      // Get current user ID
      const user = await getCurrentUser();
      if (!user) {
        setAlertConfig({
          title: 'Error',
          text: 'Please log in to submit a book suggestion',
          type: 'error'
        });
        setShowAlert(true);
        return;
      }

      // Create document in Appwrite
      await databases.createDocument(
        READ_DATABASE_ID,
        SUGGEST_COLLECTION_ID,
        ID.unique(),
        {
          userID: user.$id,
          book_title: formData.book_title.trim(),
          book_author: formData.book_author.trim(),
          book_link: formData.book_link.trim() || null
        }
      );

      // Show success alert
      setAlertConfig({
        title: 'Thank you!',
        text: 'Your book suggestion has been submitted successfully.',
        type: 'success'
      });
      setShowAlert(true);
      
      // Reset form
      setFormData({
        book_title: '',
        book_author: '',
        book_link: ''
      });
      setErrors({});
      
      // Close modal after success
      setTimeout(() => {
        onClose();
      }, 1500);
      
    } catch (error) {
      console.error('Failed to submit book suggestion:', error);
      setAlertConfig({
        title: 'Error',
        text: 'Failed to submit your suggestion. Please try again.',
        type: 'error'
      });
      setShowAlert(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleClose = () => {
    // Reset form when modal closes
    setFormData({
      book_title: '',
      book_author: '',
      book_link: ''
    });
    setErrors({});
    setIsSubmitting(false);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View className="flex-1 bg-white">
        {/* Close Button */}
        <TouchableOpacity className="absolute right-5 top-5 z-10" onPress={handleClose}>
          <View className="w-12 h-12 rounded-full bg-[#F4F7FD] items-center justify-center">
            <Text className="text-4xl text-black font-light">×</Text>
          </View>
        </TouchableOpacity>

        <ScrollView 
          className="flex-1"
          contentContainerStyle={{ paddingBottom: 40 }}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Introduction Card */}
          <View className="mx-5 bg-white rounded-2xl mt-5">
            <View className="flex-col items-center">
              <View className="rounded-xl items-center justify-center">
                <Image source={require('@/assets/images/book-placeholder.png')} style={{ width: 150, height: 150 }} />
              </View>
              <View className="flex-1 items-center justify-center">
                <Text className="text-lg font-bold text-gray-900 mb-2">
                  Help Grow Our Library
                </Text>
                <Text className="text-gray-600 text-base leading-6 text-center">
                  Suggest books you'd like to see in our collection
                </Text>
              </View>
            </View>
          </View>

          {/* Form Card */}
          <View className="mx-5 mt-4 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            {/* Book Title */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Book Title <Text className="text-red-500">*</Text>
              </Text>
              <View className={`flex-row items-center rounded-xl px-3 bg-white border ${
                errors.book_title ? 'border-red-300' : 'border-gray-400'
              }`} style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                <TextInput
                  className="flex-1 text-gray-900 font-['Inter-Regular']"
                  placeholder="Enter the book title"
                  placeholderTextColor="#9ca3af"
                  value={formData.book_title}
                  onChangeText={(text) => handleInputChange('book_title', text)}
                  autoCapitalize="words"
                  style={Platform.OS === 'android' ? {
                    height: 30,
                    paddingVertical: 0,
                    textAlignVertical: 'center',
                    includeFontPadding: false
                  } : {}}
                />
              </View>
              {errors.book_title && (
                <Text className="text-red-500 text-sm mt-2 ml-1">{errors.book_title}</Text>
              )}
            </View>

            {/* Author */}
            <View className="mb-6">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Author <Text className="text-red-500">*</Text>
              </Text>
              <View className={`flex-row items-center rounded-xl px-3 bg-white border ${
                errors.book_author ? 'border-red-300' : 'border-gray-400'
              }`} style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                <TextInput
                  className="flex-1 text-gray-900 font-['Inter-Regular']"
                  placeholder="Enter the author's name"
                  placeholderTextColor="#9ca3af"
                  value={formData.book_author}
                  onChangeText={(text) => handleInputChange('book_author', text)}
                  autoCapitalize="words"
                  style={Platform.OS === 'android' ? {
                    height: 30,
                    paddingVertical: 0,
                    textAlignVertical: 'center',
                    includeFontPadding: false
                  } : {}}
                />
              </View>
              {errors.book_author && (
                <Text className="text-red-500 text-sm mt-2 ml-1">{errors.book_author}</Text>
              )}
            </View>

            {/* Link to Book (Optional) */}
            <View className="mb-8">
              <Text className="text-sm font-semibold text-gray-700 mb-3">
                Link to Book (Optional)
              </Text>
              <View className={`flex-row items-center rounded-xl px-3 bg-white border ${
                errors.book_link ? 'border-red-300' : 'border-gray-400'
              }`} style={{ paddingVertical: Platform.OS === 'android' ? 6 : 14 }}>
                <TextInput
                  className="flex-1 text-gray-900 font-['Inter-Regular']"
                  placeholder="https://example.com/book"
                  placeholderTextColor="#9ca3af"
                  value={formData.book_link}
                  onChangeText={(text) => handleInputChange('book_link', text)}
                  keyboardType="url"
                  autoCapitalize="none"
                  autoCorrect={false}
                  style={Platform.OS === 'android' ? {
                    height: 30,
                    paddingVertical: 0,
                    textAlignVertical: 'center',
                    includeFontPadding: false
                  } : {}}
                />
              </View>
              {errors.book_link && (
                <Text className="text-red-500 text-sm mt-2 ml-1">{errors.book_link}</Text>
              )}
              {!errors.book_link && (
                <Text className="text-gray-500 text-xs mt-2 ml-1">
                  Provide a link to where this book can be found online
                </Text>
              )}
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              className={`rounded-xl overflow-hidden ${
                isSubmitting
                  ? 'bg-gray-400' 
                  : 'bg-indigo-600 shadow-lg shadow-indigo-600/25'
              }`}
              onPress={handleSubmit}
              disabled={isSubmitting}
              activeOpacity={0.8}
            >
              <View className="flex-row items-center justify-center py-4 px-6">
                {isSubmitting ? (
                  <>
                    <View className="w-5 h-5 mr-3">
                      <View className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    </View>
                    <Text className="text-white text-base font-semibold">Submitting...</Text>
                  </>
                ) : (
                  <Text className="text-white text-base font-semibold ml-3">Submit</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Guidelines Card */}
          <View className="mx-5 mt-4 bg-amber-50 rounded-2xl p-6 border border-amber-100">
            <View className="flex-row items-start">
              <View className="w-8 h-8 bg-amber-100 rounded-full items-center justify-center mr-3 mt-0.5">
                <Ionicons name="information-circle" size={16} color="#d97706" />
              </View>
              <View className="flex-1">
                <Text className="text-amber-800 font-semibold text-base mb-2">
                  Copyright Guidelines
                </Text>
                <Text className="text-amber-700 text-sm leading-5">
                  Our library includes books in the public domain or with expired copyrights, generally published before 1927 in the US. Please ensure your suggestions comply with copyright laws.
                </Text>
              </View>
            </View>
          </View>

          {/* Process Timeline */}
          <View className="mx-5 mt-4 bg-white rounded-2xl p-6 border border-gray-100 shadow-sm">
            <Text className="text-lg font-bold text-gray-900 mb-6">What happens next?</Text>
            
            <View className="relative">
              {/* Timeline Line */}
              <View className="absolute left-4 top-8 bottom-0 w-0.5 bg-indigo-100" />
              
              {/* Step 1 */}
              <View className="flex-row items-start mb-8">
                <View className="w-8 h-8 bg-indigo-600 rounded-full items-center justify-center mr-4 relative z-10">
                  <Text className="text-white text-sm font-bold">1</Text>
                </View>
                <View className="flex-1 pt-1">
                  <Text className="text-gray-900 font-semibold text-base mb-1">Review Process</Text>
                  <Text className="text-gray-600 text-sm leading-5">
                    Our team reviews suggestions for copyright status and content appropriateness.
                  </Text>
                </View>
              </View>

              {/* Step 2 */}
              <View className="flex-row items-start mb-8">
                <View className="w-8 h-8 bg-indigo-600 rounded-full items-center justify-center mr-4 relative z-10">
                  <Text className="text-white text-sm font-bold">2</Text>
                </View>
                <View className="flex-1 pt-1">
                  <Text className="text-gray-900 font-semibold text-base mb-1">Acquisition</Text>
                  <Text className="text-gray-600 text-sm leading-5">
                    If approved, we'll source the book from public archives or authorized repositories.
                  </Text>
                </View>
              </View>

              {/* Step 3 */}
              <View className="flex-row items-start">
                <View className="w-8 h-8 bg-indigo-600 rounded-full items-center justify-center mr-4 relative z-10">
                  <Text className="text-white text-sm font-bold">3</Text>
                </View>
                <View className="flex-1 pt-1">
                  <Text className="text-gray-900 font-semibold text-base mb-1">Publication</Text>
                  <Text className="text-gray-600 text-sm leading-5">
                    The book will be formatted and added to the library within 24-48 hours.
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </ScrollView>

        {/* Custom Alert */}
        <CustomAlert
          visible={showAlert}
          type={alertConfig.type}
          title={alertConfig.title}
          text={alertConfig.text}
          onClose={() => setShowAlert(false)}
        />
      </View>
    </Modal>
  );
} 