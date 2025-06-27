import SecondaryHeader from '@/components/secondaryHeader';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { processSentence } from '@/utils/storySentence';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_SCENARIO_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_SCENARIO_COLLECTION_ID;

// --- JWT-fetch helper for Gemini endpoints ---
async function fetchWithJwt(url: string, options: any = {}) {
  let token = await getValidJwt();
  options.headers = { ...(options.headers || {}), Authorization: `Bearer ${token}` };
  let resp = await fetch(url, options);
  if (resp.status === 401) {
    // expired, refresh once
    token = await getValidJwt(true);
    options.headers.Authorization = `Bearer ${token}`;
    resp = await fetch(url, options);
  }
  return resp;
}

// --- Translate description helper ---
async function translateDescription(input: string, targetLang: string): Promise<string> {
  if (!input || !targetLang) return '';
  try {
    const prompt = `Summarize the following roleplay scenario description as a short, natural sentence in ${targetLang}. Only return the summary sentence, no extra text, no JSON, no formatting.\n\nInput: ${input}`;
    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    let summary = (data.reply || data.answer || '').trim();
    processSentence({
      sentence: summary,
      language: targetLang,
    }).catch(() => {});
    return summary;
  } catch {
    return '';
  }
}

// --- Translate name helper ---
async function translateName(input: string, targetLang: string): Promise<string> {
  if (!input || !targetLang) return '';
  try {
    const prompt = `Create an engaging, creative scenario title in ${targetLang} that captures the essence and emotion of this roleplay concept. The title should be intriguing, memorable, and make users want to participate in the scenario. Avoid simply summarizing the description - instead focus on the mood, theme, or a compelling element that draws users in. Keep it concise (2-6 words). Only return the title, no extra text, no JSON, no formatting.\n\nRoleplay concept: ${input}`;
    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    const data = await response.json();
    let title = (data.reply || data.answer || '').trim();
    processSentence({
      sentence: title,
      language: targetLang,
    }).catch(() => {});
    return title;
  } catch {
    return '';
  }
}

const CreateScene = () => {
  const router = useRouter();
  const { data: course } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const currentLearn = course?.current_learn || '';
  const currentInstruct = course?.current_instruct || '';
  const [privacy, setPrivacy] = useState(false);
  const [privacyError, setPrivacyError] = useState(false);
  const [sceneDescription, setSceneDescription] = useState('');
  const [yourRole, setYourRole] = useState('');
  const [botRole, setBotRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState('');
  const role = course?.role || 'user';

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const user = await account.get();
        if (!cancelled && user?.$id) setUserId(user.$id);
      } catch {}
    })();
    return () => { cancelled = true; };
  }, []);

  const canTogglePrivacy = role === 'premium';

  const handlePrivacyToggle = () => {
    if (canTogglePrivacy) {
      setPrivacy(p => !p);
      setPrivacyError(false);
    } else {
      setPrivacyError(true);
    }
  };

  const handleGenerateScene = async () => {
    // Input validation - check for empty or whitespace-only fields
    if (!sceneDescription.trim()) {
      Alert.alert('Missing Information', 'Please enter a scene description before generating.');
      return;
    }

    if (!yourRole.trim()) {
      Alert.alert('Missing Information', 'Please enter your role before generating.');
      return;
    }

    if (!botRole.trim()) {
      Alert.alert('Missing Information', 'Please enter the bot role before generating.');
      return;
    }

    // Length validation
    if (sceneDescription.length > 500) {
      Alert.alert('Description Too Long', 'Scene description must be 500 characters or less.');
      return;
    }

    if (yourRole.length > 500) {
      Alert.alert('Description Too Long', 'Your role must be 500 characters or less.');
      return;
    }

    if (botRole.length > 500) {
      Alert.alert('Description Too Long', 'Bot role must be 500 characters or less.');
      return;
    }

    // Confirmation dialog
    Alert.alert(
      'Create Scene',
      'This will create a new roleplay scenario with the details you provided.',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Confirm',
          style: 'default',
          onPress: () => {
            generateSceneConfirmed();
          },
        },
      ]
    );
  };

  const generateSceneConfirmed = async () => {
    setLoading(true);
    setError('');

    try {
      // Generate tags based on the scenario
      const tagsPrompt = `Based on this roleplay scenario, generate 3-5 relevant tags that describe the context, setting, or theme. Return only the tags separated by commas, no extra text.

Scene: ${sceneDescription}
Your Role: ${yourRole}
Bot Role: ${botRole}`;

      const tagsResponse = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: tagsPrompt }),
      });

      const tagsData = await tagsResponse.json();
      const tagsString = (tagsData.reply || tagsData.answer || '').trim();
      const tags = tagsString.split(',').map((tag: string) => tag.trim()).filter(Boolean).slice(0, 5);

      // Translate description and name
      const [translatedDescription, translatedName] = await Promise.all([
        translateDescription(sceneDescription, currentLearn),
        translateName(sceneDescription, currentLearn),
      ]);

      // Save to database
      if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_SCENARIO_COLLECTION_ID) {
        try {
          const docId = ID.unique();
          const docData: any = {
            description: translatedDescription || sceneDescription,
            name: translatedName || 'Untitled Scenario',
            userRole: yourRole,
            botRole: botRole,
            tags: tags,
            language: currentLearn,
            private: privacy,
            creator: userId,
          };

          const scenarioDoc = await databases.createDocument(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_SCENARIO_COLLECTION_ID,
            docId,
            docData
          );

          // Navigate back to roleplay screen
          router.replace('/(features)/(roleplay)/roleplay');
        } catch (err: any) {
          setError(err?.message || 'Failed to save scenario to database.');
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to generate scenario.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/roleplay.png')}
        label="Create Scene"
        onBackPress={() => router.replace('/(features)/(roleplay)/roleplay')}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={8}
      >
        <View className="flex-1">
          <ScrollView 
            className="bg-white" 
            contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }} 
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View className="px-6 pb-2 bg-white">
              {/* Scene Description Section */}
              <View className="mb-6">
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1 mr-4">
                    <Text className="text-2xl font-bold mb-2 mt-4">Describe the scene</Text>
                    <Text className="text-gray-500">Describe the conversation scene or context</Text>
                  </View>
                  <Image 
                    source={require('@/assets/images/interactive-chat.png')} 
                    style={{ width: 100, height: 100 }} 
                    resizeMode="contain" 
                  />
                </View>
                <View className="relative">
                  <TextInput
                    className="border border-gray-300 rounded-xl p-4 text-base bg-white mb-2"
                    placeholder="Aa"
                    value={sceneDescription}
                    onChangeText={setSceneDescription}
                    multiline
                    scrollEnabled
                    style={{ height: 100, textAlignVertical: 'top' }}
                    maxLength={550}
                  />
                  <View className="mt-1 px-1">
                    {sceneDescription.length <= 500 ? (
                      <Text className="text-gray-600 text-xs font-['Inter-Regular']">
                        {500 - sceneDescription.length} characters remaining
                      </Text>
                    ) : (
                      <Text className="text-red-600 text-xs font-['Inter-Regular']">
                        {sceneDescription.length - 500} characters exceeded
                      </Text>
                    )}
                  </View>
                </View>
                <Text className="text-xs text-gray-400">
                  e.g. 'Ordering coffee at Starbucks'
                </Text>
              </View>

              {/* Your Role Section */}
              <View className="mb-6">
                <View className="flex-row items-start justify-between mb-2">
                  <Image 
                    source={require('@/assets/images/about-you.png')} 
                    style={{ width: 100, height: 100 }} 
                    resizeMode="contain"
                  />
                  <View className="flex-1 ml-4">
                    <Text className="text-2xl font-bold mb-2 mt-4">Your Role</Text>
                    <Text className="text-gray-500">Your role in this conversation</Text>
                  </View>
                </View>
                <View className="relative">
                  <TextInput
                    className="border border-gray-300 rounded-xl p-4 text-base bg-white mb-2"
                    placeholder="Aa"
                    value={yourRole}
                    onChangeText={setYourRole}
                    multiline
                    scrollEnabled
                    style={{ height: 100, textAlignVertical: 'top' }}
                    maxLength={550}
                  />
                  <View className="mt-1 px-1">
                    {yourRole.length <= 500 ? (
                      <Text className="text-gray-600 text-xs font-['Inter-Regular']">
                        {500 - yourRole.length} characters remaining
                      </Text>
                    ) : (
                      <Text className="text-red-600 text-xs font-['Inter-Regular']">
                        {yourRole.length - 500} characters exceeded
                      </Text>
                    )}
                  </View>
                </View>
                <Text className="text-xs text-gray-400">
                  e.g. 'A customer ordering coffee at Starbucks'
                </Text>
              </View>

              {/* Bot Role Section */}
              <View className="mb-6">
                <View className="flex-row items-start justify-between mb-2">
                  <View className="flex-1 mr-4">
                    <Text className="text-2xl font-bold mb-2 mt-4">Bot Role</Text>
                    <Text className="text-gray-500">AI's role in this conversation</Text>
                  </View>
                  <Image 
                    source={require('@/assets/images/chatbot.png')} 
                    style={{ width: 100, height: 100 }} 
                    resizeMode="contain" 
                  />
                </View>
                <View className="relative">
                  <TextInput
                    className="border border-gray-300 rounded-xl p-4 text-base bg-white mb-2"
                    placeholder="Aa"
                    value={botRole}
                    onChangeText={setBotRole}
                    multiline
                    scrollEnabled
                    style={{ height: 100, textAlignVertical: 'top' }}
                    maxLength={550}
                  />
                  <View className="mt-1 px-1">
                    {botRole.length <= 500 ? (
                      <Text className="text-gray-600 text-xs font-['Inter-Regular']">
                        {500 - botRole.length} characters remaining
                      </Text>
                    ) : (
                      <Text className="text-red-600 text-xs font-['Inter-Regular']">
                        {botRole.length - 500} characters exceeded
                      </Text>
                    )}
                  </View>
                </View>
                <Text className="text-xs text-gray-400">
                  e.g. 'Starbucks barista'
                </Text>
              </View>

              {/* Privacy Toggle */}
              <View className="mb-6">
                <Text className="text-lg font-bold mb-1">Privacy</Text>
                <View className="flex-row items-center justify-between mb-2">
                  <Text className="text-base font-medium text-gray-500">{privacy && canTogglePrivacy ? 'Private' : 'Public'}</Text>
                  <TouchableOpacity
                    className={`flex-row items-center w-16 h-8 rounded-full ${privacy && canTogglePrivacy ? 'bg-white border border-black' : 'bg-black'}`}
                    activeOpacity={0.7}
                    onPress={handlePrivacyToggle}
                  >
                    <View
                      className={`w-6 h-6 rounded-full ${privacy && canTogglePrivacy ? 'bg-black ml-auto' : 'bg-white'} ${privacy && canTogglePrivacy ? '' : 'mr-auto'}`}
                      style={{ margin: 4 }}
                    />
                  </TouchableOpacity>
                </View>
                {privacyError && (
                  <Text className="text-xs text-red-500 mb-1">As a free user, you cannot enact privacy.</Text>
                )}
              </View>

              {/* Loading and Error States */}
              {loading && (
                <View className="items-center my-4">
                  <ActivityIndicator size="large" color="#6366f1" />
                </View>
              )}
              {error && (
                <Text className="text-red-500 my-2 text-center">{error}</Text>
              )}
            </View>
          </ScrollView>

          {/* Fixed Bottom Section */}
          <View className="absolute left-0 right-0 bottom-0 px-6 pb-6 bg-white" style={{ zIndex: 10 }}>
            <TouchableOpacity 
              className="bg-indigo-600 rounded-full py-3" 
              onPress={handleGenerateScene} 
              disabled={loading || sceneDescription.length > 500 || yourRole.length > 500 || botRole.length > 500}
              style={{ opacity: (loading || sceneDescription.length > 500 || yourRole.length > 500 || botRole.length > 500) ? 0.5 : 1 }}
            >
              <Text className="text-white text-center text-lg font-bold">
                {loading ? 'Generating...' : 'Generate'}
              </Text>
            </TouchableOpacity>
            <Text className="text-xs text-gray-400 text-left mt-2 mb-4 ml-2">
              By continuing, you confirm that you understand and agree to our{' '}
              <Text className="text-indigo-500 underline">community guidelines</Text>.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateScene; 