import ErrorContent from '@/components/error/errorContent';
import LoadingStory from '@/components/loading/loadingStory';
import SecondaryHeader from '@/components/secondaryHeader';
import { LEVELS } from '@/constants/levels';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { generateStoryAudio } from '@/utils/storyAudio';
import { processSentence } from '@/utils/storySentence';
import { Ionicons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_STORY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_COLLECTION_ID;
const APPWRITE_PUBLIC_ENDPOINT = 'https://nyc.cloud.appwrite.io/v1';
const APPWRITE_STORY_IMAGE_BUCKET_ID = process.env.EXPO_PUBLIC_APPWRITE_STORY_IMAGE_BUCKET_ID;
const APPWRITE_PROJECT_ID = process.env.EXPO_PUBLIC_APPWRITE_PROJECT_ID;

function stripCodeFences(str: string) {
  return str.replace(/^```json\s*/i, '')
    .replace(/^```\s*/i, '')
    .replace(/```$/i, '')
    .trim();
}

function isLineBreakSentence(sentence: string) {
  return sentence.trim() === '' || /^\s*\n+\s*$/.test(sentence);
}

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
    const prompt = `Summarize the following user input as a short, natural sentence in ${targetLang}. Only return the summary sentence, no extra text, no JSON, no formatting.\n\nInput: ${input}`;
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
    const prompt = `Create an engaging, creative story title in ${targetLang} that captures the essence and emotion of this story concept. The title should be intriguing, memorable, and make readers want to read the story. Avoid simply summarizing the plot - instead focus on the mood, theme, or a compelling element that draws readers in. Keep it concise (2-6 words). Only return the title, no extra text, no JSON, no formatting.\n\nStory concept: ${input}`;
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

// AI Content Moderation Function
async function checkContentAppropriateness(description: string): Promise<boolean> {
  try {
    const moderationPrompt = `
You are a content moderation AI. Analyze the following story description and determine if it's appropriate for a general audience language learning app.

Story description: "${description}"

Check for:
- Violence, gore, or harmful content
- Sexual or adult content
- Hate speech or discrimination
- Drug abuse or illegal activities
- Self-harm or dangerous behaviors
- Inappropriate language or profanity

Respond with ONLY a JSON object in this exact format:
{
  "appropriate": true/false,
  "reason": "brief explanation if inappropriate"
}
`;

    const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: moderationPrompt }),
    });

    const data = await response.json();
    const output = data.reply || data.answer || '';
    const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
    
    try {
      const parsed = JSON.parse(cleaned);
      return parsed.appropriate === true;
    } catch {
      // If parsing fails, err on the side of caution
      return false;
    }
  } catch (error) {
    console.error('Content moderation check failed:', error);
    // If moderation service fails, allow content to proceed
    return true;
  }
}

const CreateStory = () => {
  const router = useRouter();
  const { data: course } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const currentLevelIndex = course?.current_level ?? 0;
  const currentLearn = course?.current_learn || '';
  const currentInstruct = course?.current_instruct || '';
  const [level, setLevel] = useState(currentLevelIndex);
  const [showLevelDropdown, setShowLevelDropdown] = useState(false);
  const [privacy, setPrivacy] = useState(true);
  const [privacyError, setPrivacyError] = useState(false);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [userId, setUserId] = useState('');
  const role = course?.role || 'user';
  const [showError, setShowError] = useState(false);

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

  const handlePrivacyToggle = () => {
    setPrivacy(p => !p);
    setPrivacyError(false);
  };

  const handleGenerateStory = async () => {
    if (!description.trim() || description.length > 500) return;
    
    setLoading(true);
    setError(null);
    
    try {
      // Step 1: Check content appropriateness
      const isAppropriate = await checkContentAppropriateness(description);
      
      if (!isAppropriate) {
        setLoading(false);
        setShowError(true);
      return;
    }
    
      // Step 2: Proceed with story generation if content is appropriate
      await generateStoryConfirmed();
    } catch (err: any) {
      setError(err?.message || 'Failed to generate story.');
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    setShowError(false);
    setDescription('');
    setError(null);
  };

  const generateStoryConfirmed = async () => {
    try {
      let storyPrompt = `You are a story generator. Please reset any previous context and generate a new story. The story should be written in ${currentLearn}. `;
      
      switch (level) {
        case 0:
          storyPrompt += `The story should be very simple and short (less than 200 words) as the user is new to the ${currentLearn} language. `;
          break;
        case 1:
          storyPrompt += `The story should be short (less than 300 words) and use simple language as the user knows some common words in ${currentLearn}. `;
          break;
        case 2:
          storyPrompt += `The story should be medium length (less than 400 words) and use words with intermediate level difficulties as the user can have basic conversations in ${currentLearn}. `;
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
      
      // Generate story content
      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: storyPrompt }),
      });

      const data = await response.json();
      const output = data.reply || data.answer || 'No answer received';
      const cleaned = stripCodeFences(typeof output === 'string' ? output : '');
      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch {
        throw new Error('Failed to parse story content');
      }

      if (parsed && parsed.sentences && Array.isArray(parsed.sentences) && parsed.story) {
        // Process sentences and generate audio in background
        const descriptionPromise = translateDescription(description, currentLearn);
        const namePromise = translateName(description, currentLearn);
        
        const sentencePromises = parsed.sentences.map((sentence: string, i: number) => {
          if (isLineBreakSentence(sentence)) {
            return Promise.resolve({ type: 'linebreak', key: `lb-${i}` });
          }
          return processSentence({
            sentence,
            language: currentLearn,
          })
            .then(processed => ({ type: 'sentence', ...processed, key: `s-${i}` }))
            .catch(err => ({ type: 'error', error: err?.message || 'Failed to process sentence', sentence, key: `e-${i}` }));
        });

        // Skip audio generation for B2+ levels (level 3 and above)
        const shouldGenerateAudio = level < 3; // A1=0, A2=1, B1=2, B2=3, C1=4, C2=5
        
        const [results, audio, translatedDescription, translatedName] = await Promise.all([
          Promise.all(sentencePromises),
          shouldGenerateAudio ? generateStoryAudio(parsed.story, currentLearn).catch(() => null) : Promise.resolve(null),
          descriptionPromise,
          namePromise,
        ]);

        // Save story to database
        if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_STORY_COLLECTION_ID && parsed.story && parsed.sentences) {
          const docId = ID.unique();
          const docData: any = {
            story: parsed.story,
            sentences: parsed.sentences,
            level: level,
            premium: true, // Set premium = true for newly created stories
          };
          
          // Set audioID based on level and audio generation result
          if (shouldGenerateAudio && audio && audio.audioID) {
            docData.audioID = audio.audioID;
          } else {
            docData.audioID = "unavailable"; // Set to unavailable for B2+ levels or failed audio generation
          }
          if (userId) docData.creator = userId;
          if (audio && audio.voiceName) docData.voice = audio.voiceName;
          if (currentLearn) docData.language = currentLearn;
          if (typeof privacy === 'boolean') docData.private = privacy;
          if (translatedDescription) docData.description = translatedDescription;
          if (translatedName) docData.name = translatedName;
          docData.read = 0;
          
          await databases.createDocument(
            APPWRITE_RESOURCE_DATABASE_ID,
            APPWRITE_STORY_COLLECTION_ID,
            docId,
            docData
          );
          
          // Redirect to the story page
          router.replace(`/(features)/(miniStories)/${docId}`);
        }
      }
    } catch (err: any) {
      throw err; // Re-throw error to be handled by handleGenerateStory
    }
  };

  // Show loading screen when generating
  if (loading) {
    return <LoadingStory 
      currentStage="preparing"
      onStageComplete={() => {
        // This will be handled by the redirect in generateStoryConfirmed
      }} 
    />;
  }

  // Show error screen if content was inappropriate
  if (showError) {
    return <ErrorContent onRegenerate={handleRegenerate} />;
  }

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
              <View className="items-center mb-4">
                <Image source={require('@/assets/images/creative-writing.png')} style={{ width: 120, height: 120 }} resizeMode="contain" />
              </View>
              <Text className="text-2xl font-bold text-center mb-2">What kind of stories do you need help creating?</Text>
              <Text className="text-lg font-bold mt-4 mb-1">Level</Text>
              <Text className="text-gray-500 mb-2">Choose the difficult level of the story.</Text>
              
              <TouchableOpacity
                className="border border-gray-300 rounded-lg px-4 py-3 flex-row items-center justify-between mb-2 bg-white"
                onPress={() => setShowLevelDropdown(!showLevelDropdown)}
                activeOpacity={0.8}
              >
                <Text className="text-base">{LEVELS[level]}</Text>
                <Ionicons name={showLevelDropdown ? 'chevron-up' : 'chevron-down'} size={20} color="#888" />
              </TouchableOpacity>

              {/* Dropdown options */}
              {showLevelDropdown && (
                <View className="border border-gray-200 rounded-lg bg-white mb-2 shadow-sm">
                  {LEVELS.map((lvl, idx) => (
                    <TouchableOpacity
                      key={lvl}
                      className={`px-4 py-3 flex-row items-center justify-between ${
                        idx !== LEVELS.length - 1 ? 'border-b border-gray-100' : ''
                      } ${level === idx ? 'bg-indigo-50' : ''}`}
                      onPress={() => {
                        setLevel(idx);
                        setShowLevelDropdown(false);
                      }}
                      activeOpacity={0.7}
                    >
                      <Text className={`text-base ${level === idx ? 'text-indigo-600 font-medium' : 'text-gray-700'}`}>
                        {lvl}
                      </Text>
                      {level === idx && (
                        <Ionicons name="checkmark" size={20} color="#4f46e5" />
                      )}
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              {/* Note about audio availability for B2+ levels */}
              {level >= 3 && (
                <View className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-2">
                  <Text className="text-sm text-amber-800">
                    📢 Story audio is not available for B2 and higher levels.
                  </Text>
                </View>
              )}

              <Text className="text-lg font-bold mt-4 mb-1">Privacy</Text>
              <View className="flex-row items-center justify-between mb-2">
                <Text className="text-base font-medium text-gray-500">{privacy ? 'Private' : 'Public'}</Text>
                <TouchableOpacity
                  className={`flex-row items-center w-16 h-8 rounded-full ${privacy ? 'bg-white border border-black' : 'bg-black'}`}
                  activeOpacity={0.7}
                  onPress={handlePrivacyToggle}
                >
                  <View
                    className={`w-6 h-6 rounded-full ${privacy ? 'bg-black ml-auto' : 'bg-white'} ${privacy ? '' : 'mr-auto'}`}
                    style={{ margin: 4 }}
                  />
                </TouchableOpacity>
              </View>
              {privacyError && (
                <Text className="text-xs text-red-500 mb-1">As a free user, you cannot enact privacy.</Text>
              )}
              <Text className="text-lg font-bold mt-4 mb-1">Describe the story</Text>
              <Text className="text-gray-500 mb-2">Describe the setting and key details of your story</Text>
              <View className="relative">
                <TextInput
                  className="border border-gray-300 rounded-xl p-4 text-base bg-white mb-2"
                  placeholder="Aa"
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  scrollEnabled
                  style={{ height: 120, textAlignVertical: 'top' }}
                  maxLength={550}
                />
                <View className="mt-1 px-1">
                  {description.length <= 500 ? (
                    <Text className="text-gray-600 text-xs font-['Inter-Regular']">
                      {500 - description.length} characters remaining
                    </Text>
                  ) : (
                    <Text className="text-red-600 text-xs font-['Inter-Regular']">
                      {description.length - 500} characters exceeded
                    </Text>
                  )}
                </View>
              </View>
              <Text className="text-xs text-gray-400 mb-4">
                e.g. 'Today, Mei Mei takes a quiet but meaningful step—she's adopting her first cat from the local shelter.'
              </Text>
              {error && (
                <Text className="text-red-500 my-2">{error}</Text>
              )}
            </View>
          </ScrollView>
          <View className="absolute left-0 right-0 bottom-0 px-6 pb-6 bg-white" style={{ zIndex: 10 }}>
            <TouchableOpacity 
              className="bg-indigo-600 rounded-full py-3" 
              onPress={handleGenerateStory} 
              disabled={loading || description.length > 500}
              style={{ opacity: (loading || description.length > 500) ? 0.5 : 1 }}
            >
              <Text className="text-white text-center text-lg font-bold">Generate</Text>
            </TouchableOpacity>
            <Text className="text-xs text-gray-400 text-left mt-2 mb-4 ml-2">
              This will use AI to generate your story.
            </Text>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default CreateStory;
 