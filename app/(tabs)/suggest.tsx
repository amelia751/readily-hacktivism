import { LinearGradient } from 'expo-linear-gradient';
import { TriangleAlert as AlertTriangle, BookOpen, Check, Info, Send } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

interface FormData {
  title: string;
  author: string;
  link: string;
  description: string;
  reason: string;
}

export default function SuggestScreen() {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    author: '',
    link: '',
    description: '',
    reason: ''
  });
  const [errors, setErrors] = useState<Partial<FormData>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Partial<FormData> = {};
    if (!formData.title.trim()) {
      newErrors.title = 'Book title is required';
    }
    if (!formData.author.trim()) {
      newErrors.author = 'Author name is required';
    }
    if (formData.link && !formData.link.startsWith('http')) {
      newErrors.link = 'Please enter a valid URL starting with http:// or https://';
    }
    if (!formData.reason.trim()) {
      newErrors.reason = 'Please tell us why you recommend this book';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSubmitted(true);
      setFormData({
        title: '',
        author: '',
        link: '',
        description: '',
        reason: ''
      });
      setTimeout(() => setIsSubmitted(false), 5000);
    }, 1500);
  };

  const handleInputChange = (field: keyof FormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors(prev => ({ ...prev, [field]: undefined }));
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      {/* Header */}
      <View className="bg-white px-5 py-4 border-b border-gray-200 shadow-sm">
        <View className="flex-row items-center space-x-3">
          <BookOpen size={24} color="#4f46e5" strokeWidth={2} />
          <Text className="text-2xl font-bold text-gray-900">Suggest a Book</Text>
        </View>
      </View>

      <ScrollView 
        className="flex-1"
        contentContainerStyle={{ paddingBottom: 40 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Introduction */}
        <View className="mx-5 my-5 rounded-2xl overflow-hidden shadow-lg shadow-indigo-600/15">
          <LinearGradient
            colors={['#4f46e5', '#818cf8']}
            style={{ padding: 24 }}
          >
            <View className="items-center">
              <Text className="text-xl font-bold text-white mb-3 text-center">
                Help Grow Our Library
              </Text>
              <Text className="text-base text-white/90 leading-6 text-center">
                Suggest books you'd like to see in our collection. We focus on public domain works and books with expired copyrights to ensure legal access for all readers.
              </Text>
            </View>
          </LinearGradient>
        </View>

        {/* Copyright Notice */}
        <View className="mx-5 mb-5 bg-yellow-50 rounded-xl p-4 flex-row border border-yellow-100">
          <View className="mr-3 mt-0.5">
            <AlertTriangle size={20} color="#f59e0b" strokeWidth={2} />
          </View>
          <View className="flex-1">
            <Text className="text-base font-semibold text-amber-800 mb-1">Copyright Guidelines</Text>
            <Text className="text-sm text-amber-800 leading-5">
              Our library only includes books that are in the public domain or have expired copyrights, generally published before 1927 in the US. Please ensure your suggestions comply with copyright laws.
            </Text>
          </View>
        </View>

        {/* Success Message */}
        {isSubmitted && (
          <View className="mx-5 mb-5 bg-emerald-50 rounded-xl p-4 flex-row border border-emerald-100">
            <View className="mr-3 mt-0.5">
              <Check size={20} color="#10b981" strokeWidth={2} />
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-emerald-800 mb-1">Thank You!</Text>
              <Text className="text-sm text-emerald-800 leading-5">
                Your book suggestion has been submitted successfully. Our team will review it shortly.
              </Text>
            </View>
          </View>
        )}

        {/* Form */}
        <View className="mx-5 mb-5 bg-white rounded-2xl p-6">
          <Text className="text-lg font-bold text-gray-900 mb-5">Book Details</Text>

          {/* Book Title */}
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Book Title <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`bg-gray-50 border ${
                errors.title ? 'border-red-500' : 'border-gray-200'
              } rounded-lg px-4 py-3 text-base text-gray-900`}
              placeholder="Enter book title"
              placeholderTextColor="#9ca3af"
              value={formData.title}
              onChangeText={(text) => handleInputChange('title', text)}
            />
            {errors.title && <Text className="text-red-500 text-sm mt-1">{errors.title}</Text>}
          </View>

          {/* Author */}
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Author <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`bg-gray-50 border ${
                errors.author ? 'border-red-500' : 'border-gray-200'
              } rounded-lg px-4 py-3 text-base text-gray-900`}
              placeholder="Enter author's name"
              placeholderTextColor="#9ca3af"
              value={formData.author}
              onChangeText={(text) => handleInputChange('author', text)}
            />
            {errors.author && <Text className="text-red-500 text-sm mt-1">{errors.author}</Text>}
          </View>

          {/* Link */}
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Link to Book (Optional)
            </Text>
            <TextInput
              className={`bg-gray-50 border ${
                errors.link ? 'border-red-500' : 'border-gray-200'
              } rounded-lg px-4 py-3 text-base text-gray-900`}
              placeholder="https://example.com/book"
              placeholderTextColor="#9ca3af"
              value={formData.link}
              onChangeText={(text) => handleInputChange('link', text)}
              keyboardType="url"
              autoCapitalize="none"
            />
            {errors.link && <Text className="text-red-500 text-sm mt-1">{errors.link}</Text>}
            <Text className="text-gray-500 text-xs mt-1">
              If available, provide a link to where this book can be found online
            </Text>
          </View>

          {/* Description */}
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Brief Description (Optional)
            </Text>
            <TextInput
              className={`bg-gray-50 border ${
                errors.description ? 'border-red-500' : 'border-gray-200'
              } rounded-lg px-4 py-3 text-base text-gray-900 min-h-[120px]`}
              placeholder="What is this book about?"
              placeholderTextColor="#9ca3af"
              value={formData.description}
              onChangeText={(text) => handleInputChange('description', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
          </View>

          {/* Reason */}
          <View className="mb-5">
            <Text className="text-sm font-semibold text-gray-700 mb-2">
              Why do you recommend this book? <Text className="text-red-500">*</Text>
            </Text>
            <TextInput
              className={`bg-gray-50 border ${
                errors.reason ? 'border-red-500' : 'border-gray-200'
              } rounded-lg px-4 py-3 text-base text-gray-900 min-h-[120px]`}
              placeholder="Tell us why this book should be added to our library"
              placeholderTextColor="#9ca3af"
              value={formData.reason}
              onChangeText={(text) => handleInputChange('reason', text)}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            {errors.reason && <Text className="text-red-500 text-sm mt-1">{errors.reason}</Text>}
          </View>

          {/* Publication Info */}
          <View className="flex-row bg-gray-100 rounded-lg p-3 mb-6 items-start">
            <Info size={16} color="#6b7280" strokeWidth={2} />
            <Text className="text-gray-500 text-sm ml-3 flex-1 leading-5">
              Please include publication year if known, especially for works that might still be under copyright protection.
            </Text>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            className={`rounded-xl overflow-hidden shadow-lg shadow-indigo-700/20 ${isSubmitting ? 'opacity-80' : ''}`}
            onPress={handleSubmit}
            disabled={isSubmitting || isSubmitted}
            activeOpacity={0.85}
          >
            <LinearGradient
              colors={isSubmitting ? ['#9ca3af', '#6b7280'] : ['#4f46e5', '#4338ca']}
              style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, gap: 12 }}
            >
              {isSubmitting ? (
                <Text className="text-white text-base font-semibold">Submitting...</Text>
              ) : (
                <>
                  <Send size={20} color="white" strokeWidth={2} />
                  <Text className="text-white text-base font-semibold">Submit Suggestion</Text>
                </>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Additional Information */}
        <View className="mx-5 mb-5">
          <Text className="text-lg font-bold text-gray-900 mb-4">What happens next?</Text>

          {/* Step 1 */}
          <View className="flex-row mb-4">
            <View className="w-8 h-8 rounded-full bg-indigo-700 items-center justify-center mr-4 mt-0.5">
              <Text className="text-white text-base font-bold">1</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900 mb-1">Review Process</Text>
              <Text className="text-sm text-gray-500 leading-5">
                Our team reviews all suggestions for copyright status, content appropriateness, and alignment with our library goals.
              </Text>
            </View>
          </View>

          {/* Step 2 */}
          <View className="flex-row mb-4">
            <View className="w-8 h-8 rounded-full bg-indigo-700 items-center justify-center mr-4 mt-0.5">
              <Text className="text-white text-base font-bold">2</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900 mb-1">Acquisition</Text>
              <Text className="text-sm text-gray-500 leading-5">
                If approved, we'll source the book from public archives or authorized repositories.
              </Text>
            </View>
          </View>

          {/* Step 3 */}
          <View className="flex-row mb-4">
            <View className="w-8 h-8 rounded-full bg-indigo-700 items-center justify-center mr-4 mt-0.5">
              <Text className="text-white text-base font-bold">3</Text>
            </View>
            <View className="flex-1">
              <Text className="text-base font-semibold text-gray-900 mb-1">Publication</Text>
              <Text className="text-sm text-gray-500 leading-5">
                The book will be formatted for our platform and added to the library, typically within 2-4 weeks.
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
