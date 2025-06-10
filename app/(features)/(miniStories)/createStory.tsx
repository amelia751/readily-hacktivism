import SecondaryHeader from '@/components/secondaryHeader';
import SmartDictionary from '@/components/smartDictionary';
import { LEVELS } from '@/constants/levels';
import { account } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { processSentence } from '@/utils/sentenceProcessor';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL;
const GEMINI_FUNCTION_URL = `${SUPABASE_URL}/functions/v1/geminiAI`;

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function isLineBreakSentence(sentence: string) {
  return sentence.trim() === '' || /^\s*\n+\s*$/.test(sentence);
}

const CreateStory = () => {
  const router = useRouter();
  const { data: course } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const currentLevelIndex = course?.current_level ?? 0;
  const currentLearn = course?.current_learn || '';
  const currentInstruct = course?.current_instruct || '';
  const [level, setLevel] = useState(currentLevelIndex);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  const [privacy, setPrivacy] = useState(false); // false = No, true = Yes
  const [privacyError, setPrivacyError] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [storyResult, setStoryResult] = useState<any>(null);
  const [debug, setDebug] = useState<any>(null);
  const [userId, setUserId] = useState('');
  const [processedSentences, setProcessedSentences] = useState<any[]>([]);
  const role = course?.role || 'user';

  // Fetch userId from Appwrite on mount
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

  // Privacy toggle logic
  const canTogglePrivacy = role === 'premium';

  const handlePrivacyToggle = () => {
    if (canTogglePrivacy) {
      setPrivacy(p => !p);
      setPrivacyError(false);
    } else {
      setPrivacyError(true);
    }
  };

  // Gemini AI story generation and sentence processing
  const handleGenerateStory = async () => {
    setLoading(true);
    setError('');
    setStoryResult(null);
    setDebug(null);
    setProcessedSentences([]);
    try {
      let storyPrompt = `You are a story generator. Please reset any previous context and generate a new story. The story should be written in ${currentLearn}. `;
      switch (level) {
        case 0:
          storyPrompt += `The story should be very simple and short (less than 150 words) as the user is new to the ${currentLearn} language. `;
          break;
        case 1:
          storyPrompt += `The story should be short (less than 250 words) and use simple language as the user knows some common words in ${currentLearn}. `;
          break;
        case 2:
          storyPrompt += `The story should be medium length (less than 350 words) and use words with intermediate level difficulties as the user can have basic conversations in ${currentLearn}. `;
          break;
        case 3:
          storyPrompt += `The story should be medium length (less than 450 words) and use high intermediate language but not too difficult, as the user can talk about various topics in ${currentLearn}. `;
          break;
        case 4:
          storyPrompt += `The story should be long (around 450 to 600 words) and use advanced language as the user can discuss most topics in detail in ${currentLearn}. `;
          break;
        case 5:
          storyPrompt += `The story should be long (around 550 to 700 words) and use advanced language as the user can express themselves fluently in ${currentLearn}. `;
          break;
        default:
          storyPrompt += `The story should be appropriate for the user's level in ${currentLearn}. `;
      }
      storyPrompt += `Here is the context and details for the story: ${description}\n`;
      storyPrompt += `\nReturn a JSON object with two fields: 'story' (the full story as a string) and 'sentences' (an array of the story broken into sentences, preserving line breaks as their own array element if present).`;
      storyPrompt += `\n\nExample:\n{\n  "story": "Once upon a time... She smiled.\n\nHe waved.",\n  "sentences": [\n    "Once upon a time...",\n    "She smiled.",\n    "\n",\n    "He waved."\n  ]\n}`;
      const response = await fetch(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
        },
        body: JSON.stringify({ prompt: storyPrompt, userId }),
      });
      const data = await response.json();
      setDebug({ ...data, userId, prompt: storyPrompt });
      const output = data.reply || data.answer || 'No answer received';
      const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = cleaned;
      }
      setStoryResult(parsed);
      // If parsed is valid and has sentences, process them
      if (parsed && parsed.sentences && Array.isArray(parsed.sentences)) {
        const sentencePromises = parsed.sentences.map((sentence: string, i: number) => {
          if (isLineBreakSentence(sentence)) {
            return Promise.resolve({ type: 'linebreak', key: `lb-${i}` });
          }
          return processSentence({
            sentence,
            language: currentLearn,
            current_instruct: currentInstruct,
            userId,
          })
            .then(processed => ({ type: 'sentence', ...processed, key: `s-${i}` }))
            .catch(err => ({ type: 'error', error: err?.message || 'Failed to process sentence', sentence, key: `e-${i}` }));
        });
        const results = await Promise.all(sentencePromises);
        setProcessedSentences(results);
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to generate story.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 bg-white">
      <SecondaryHeader
        icon={require('@/assets/features/mini-stories.png')}
        label="Create Story"
        onBackPress={() => router.replace('/(features)/(miniStories)/miniStories')}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={8}
      >
        <View className="flex-1">
          <ScrollView className="bg-white" contentContainerStyle={{ flexGrow: 1, paddingBottom: 120 }} keyboardShouldPersistTaps="handled">
            <View className="px-6 pb-4 bg-white">
              {/* Top illustration */}
              <View className="items-center mb-4">
                <Image source={require('@/assets/images/creative-writing.png')} style={{ width: 120, height: 120 }} resizeMode="contain" />
              </View>
              <Text className="text-2xl font-bold text-center mb-2">What kind of stories do you need help creating?</Text>
              {/* Level */}
              <Text className="text-lg font-bold mt-4 mb-1">Level</Text>
              <Text className="text-gray-500 mb-2">Choose the difficult level of the story.</Text>
              <TouchableOpacity
                className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between mb-2 bg-white"
                onPress={() => setShowLevelDropdown(v => !v)}
                activeOpacity={0.8}
              >
                <Text className="text-base">{LEVELS[level]}</Text>
                <Ionicons name={showLevelDropdown ? 'chevron-up' : 'chevron-down'} size={20} color="#888" />
              </TouchableOpacity>
              {showLevelDropdown && (
                <View className="border border-gray-200 rounded-lg bg-white mb-2">
                  {LEVELS.map((lvl, idx) => (
                    <TouchableOpacity
                      key={lvl}
                      className={`px-4 py-2 ${level === idx ? 'bg-indigo-50' : ''}`}
                      onPress={() => {
                        setLevel(idx);
                        setShowLevelDropdown(false);
                      }}
                    >
                      <Text className="text-base">{lvl}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
              {/* Privacy */}
              <Text className="text-lg font-bold mt-4 mb-1">Privacy</Text>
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
              {/* Description */}
              <Text className="text-lg font-bold mt-4 mb-1">Describe the story</Text>
              <Text className="text-gray-500 mb-2">Describe the setting and key details of your story</Text>
              <TextInput
                className="border border-gray-300 rounded-xl p-4 text-base bg-white mb-2"
                placeholder="Aa"
                value={description}
                onChangeText={setDescription}
                multiline
                scrollEnabled
                style={{ height: 120, textAlignVertical: 'top' }}
              />
              <Text className="text-xs text-gray-400 mb-4">
                e.g. 'Today, Mei Mei takes a quiet but meaningful step—she's adopting her first cat from the local shelter.'
              </Text>
              {/* Render Gemini AI story result and processed sentences */}
              {loading && (
                <View className="items-center my-4"><ActivityIndicator size="large" color="#6366f1" /></View>
              )}
              {error && (
                <Text className="text-red-500 my-2">{error}</Text>
              )}
              {/* Render processed sentences as interactive tokens */}
              {processedSentences.length > 0 && (
                <View className="mt-6 mb-2">
                  {processedSentences.map((item, idx) => {
                    if (item.type === 'linebreak') {
                      return <View key={item.key} style={{ height: 16 }} />;
                    }
                    if (item.type === 'error') {
                      return <Text key={item.key} className="text-xs text-red-500 mb-2">{item.error}</Text>;
                    }
                    // item.type === 'sentence'
                    return (
                      <View key={item.key} className="flex-row flex-wrap mb-2">
                        {item.tokens.map((token: string, tIdx: number) => (
                          <View key={tIdx} style={{ marginRight: 4, marginBottom: 4 }}>
                            <SmartDictionary word={token} />
                          </View>
                        ))}
                      </View>
                    );
                  })}
                </View>
              )}
              {/* Debug info */}
              {debug && (
                <View className="bg-yellow-50 rounded-xl p-4 mt-4 border border-yellow-300">
                  <Text className="text-xs font-bold text-yellow-800 mb-1">Gemini API Debug</Text>
                  <Text selectable className="text-xs text-yellow-900">
                    {JSON.stringify(debug, null, 2)}
                  </Text>
                </View>
              )}
            </View>
          </ScrollView>
          {/* Fixed Generate button and guidelines at the bottom */}
          <View className="absolute left-0 right-0 bottom-0 px-6 pb-6 bg-white" style={{ zIndex: 10 }}>
            <TouchableOpacity className="bg-indigo-600 rounded-full py-3" onPress={handleGenerateStory} disabled={loading}>
              <Text className="text-white text-center text-lg font-bold">{loading ? 'Generating...' : 'Generate'}</Text>
            </TouchableOpacity>
            <Text className="text-xs text-gray-400 text-left mt-2 mb-4 ml-2">
              By continuing, you confirm that you understand and agree to our <Text className="text-indigo-500 underline">community guidelines</Text>.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateStory; 