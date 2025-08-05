import ErrorContent from '@/components/error/errorContent';
import LoadingRoleplay from '@/components/loading/loadingRoleplay';
import SecondaryHeader from '@/components/secondaryHeader';
import CustomAlert from '@/components/ui/CustomAlert';
import { GOOGLE_TTS_CHIRP_CODES } from '@/constants/googleTTSChirpCodes';
import { NATIVE_LANGUAGES } from '@/constants/nativeLanguages';
import { account, databases, getValidJwt, ID } from '@/lib/appwrite';
import { fetchCourse } from '@/lib/queries';
import { processSentence } from '@/utils/storySentence';
import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Image, KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, TouchableOpacity, View } from 'react-native';

const GEMINI_FUNCTION_URL = 'https://readily-geminiai.deno.dev';
const APPWRITE_RESOURCE_DATABASE_ID = process.env.EXPO_PUBLIC_APPWRITE_RESOURCE_DATABASE_ID;
const APPWRITE_ROLEPLAY_COLLECTION_ID = process.env.EXPO_PUBLIC_APPWRITE_ROLEPLAY_COLLECTION_ID;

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

// AI Content Moderation Function
async function checkContentAppropriateness(sceneDescription: string, yourRole: string, botRole: string): Promise<boolean> {
  try {
    const moderationPrompt = `
You are a content moderation AI. Analyze the following roleplay scenario and determine if it's appropriate for a general audience language learning app.

Scene Description: "${sceneDescription}"
Your Role: "${yourRole}"
Bot Role: "${botRole}"

Check for:
- Violence, gore, or harmful content
- Sexual or adult content
- Hate speech or discrimination
- Drug abuse or illegal activities
- Self-harm or dangerous behaviors
- Inappropriate language or profanity
- Inappropriate roleplay scenarios or power dynamics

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
    const cleaned = output.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
    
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

// Helper function to get random voice by gender (using labels)
function getRandomVoiceByGender(gender: 'male' | 'female'): string {
  // Use English voice labels since they're language-agnostic
  const enConfig = GOOGLE_TTS_CHIRP_CODES['en'];
  const voices = enConfig.voices.filter(v => v.gender.toLowerCase() === gender.toLowerCase());
  
  if (voices.length === 0) {
    // Fallback to any voice if no gender match
    return enConfig.voices[Math.floor(Math.random() * enConfig.voices.length)].name;
  }
  
  return voices[Math.floor(Math.random() * voices.length)].name;
}

// Helper function to translate content to ALL native languages (upfront translation)
async function translateToAllLanguages(text: string, type: 'scenario' | 'role' | 'tags'): Promise<Record<string, any>> {
  const translations: Record<string, any> = {};
  
  // Translate to ALL ${NATIVE_LANGUAGES.length} languages upfront so future users don't wait
  const translatePromises = NATIVE_LANGUAGES.map(async (lang) => {
    if (lang.code === 'en') {
      // English is the source, just return the original
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
      return;
    }
    
    try {
      let prompt = '';
      if (type === 'scenario') {
        prompt = `Translate this roleplay scenario name to ${lang.label} (${lang.code}). Keep it short, intuitive, and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'role') {
        prompt = `Translate this roleplay character role to ${lang.label} (${lang.code}). Keep it concise and natural. Only return the translation, no extra text: "${text}"`;
      } else if (type === 'tags') {
        const tagsArray = Array.isArray(text) ? text : [text];
        prompt = `Translate these tags to ${lang.label} (${lang.code}). Return as comma-separated values, keeping them extremely concise: ${tagsArray.join(', ')}`;
      }
      
      const response = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt }),
      });
      
      const data = await response.json();
      const result = (data.reply || data.answer || '').trim();
      
      if (type === 'tags') {
        translations[lang.code] = result.split(',').map((tag: string) => tag.trim()).filter(Boolean);
      } else {
        translations[lang.code] = result;
      }
    } catch (error) {
      console.error(`Failed to translate to ${lang.code}:`, error);
      // Fallback to original text to ensure we have something for every language
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    }
  });
  
  // Wait for ALL translations to complete before proceeding
  await Promise.all(translatePromises);
  
  // Ensure we have translations for all languages (quality check)
  const missingLanguages = NATIVE_LANGUAGES.filter(lang => !translations[lang.code]);
  if (missingLanguages.length > 0) {
    console.warn(`Missing translations for languages: ${missingLanguages.map(l => l.code).join(', ')}`);
    // Fill in missing translations with English fallback
    missingLanguages.forEach(lang => {
      if (type === 'tags') {
        translations[lang.code] = Array.isArray(text) ? text : [text];
      } else {
        translations[lang.code] = text;
      }
    });
  }
  
  return translations;
}

const CreateScene = () => {
  const router = useRouter();
  const { data: course } = useQuery({ queryKey: ['course'], queryFn: fetchCourse });
  const [privacy, setPrivacy] = useState(true);
  const [privacyError, setPrivacyError] = useState(false);
  const [sceneDescription, setSceneDescription] = useState('');
  const [yourRole, setYourRole] = useState('');
  const [botRole, setBotRole] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [userId, setUserId] = useState('');
  const [showError, setShowError] = useState(false);
  // Debug states
  const [debugInfo, setDebugInfo] = useState<{
    step: string;
    data: any;
    timestamp: string;
  }[]>([]);
  const [showDebug, setShowDebug] = useState(false);
  const role = course?.role || 'user';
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

  const handleGenerateScene = async () => {
    if (!sceneDescription.trim() || !yourRole.trim() || !botRole.trim()) {
      setAlertConfig({
        title: 'Missing Information',
        text: 'Please fill in all fields before generating.',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    if (sceneDescription.length > 500 || yourRole.length > 500 || botRole.length > 500) {
      setAlertConfig({
        title: 'Content Too Long',
        text: 'All fields must be 500 characters or less.',
        type: 'warning'
      });
      setShowAlert(true);
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      // Step 1: Check content appropriateness
      const isAppropriate = await checkContentAppropriateness(sceneDescription, yourRole, botRole);
      
      if (!isAppropriate) {
        setLoading(false);
        setShowError(true);
        return;
      }
      
      // Step 2: Proceed with scene generation if content is appropriate
      await generateSceneConfirmed();
    } catch (err: any) {
      setError(err?.message || 'Failed to generate scene.');
      setLoading(false);
    }
  };

  const handleRegenerate = () => {
    setShowError(false);
    setSceneDescription('');
    setYourRole('');
    setBotRole('');
    setError('');
  };

  const generateSceneConfirmed = async () => {
    try {
      // Clear previous debug info
      setDebugInfo([]);
      setShowDebug(true);
      
      const addDebugInfo = (step: string, data: any) => {
        const debugEntry = {
          step,
          data,
          timestamp: new Date().toLocaleTimeString()
        };
        console.log(`[DEBUG ${debugEntry.timestamp}] ${step}:`, data);
        setDebugInfo(prev => [...prev, debugEntry]);
      };

      addDebugInfo('Starting scenario generation', {
        sceneDescription,
        yourRole,
        botRole,
        userId
      });

      // Step 1: Generate main scenario content in English with Gemini AI
      addDebugInfo('Step 1: Generating main scenario content', 'Sending request to Gemini AI...');
      
      const mainPrompt = `You are an expert roleplay scenario generator for a language learning app. Based on the user input, generate a comprehensive roleplay scenario in English.

User Input:
- Scene Description: "${sceneDescription}"
- Your Role: "${yourRole}" 
- Bot Role: "${botRole}"

Generate the following in JSON format:
{
  "scenario": "Short, intuitive scenario name in English (2-6 words, no catchy names, just descriptive)",
  "your_role": "Concise version of the user's role in English (summarized if too long)",
  "bot_role": "Concise version of the bot's role in English (summarized if too long)", 
  "bot_gender": "male or female (if roles indicate specific gender like boyfriend/girlfriend, use that; otherwise choose randomly)",
  "your_gender": "male or female (if roles indicate specific gender, use that; otherwise choose randomly)",
  "tags": ["tag1", "tag2", "tag3"] // 3-5 extremely concise tags in English describing context/setting/theme
}

Important:
- Generate everything in English first (universal scenarios work across cultures)
- The scenario name should be descriptive, not creative/catchy (e.g., "Ordering Coffee", "Job Interview")
- Roles should be summarized if the original input is too long
- Tags must be extremely concise (1-2 words each)
- If the scenario is culturally specific (e.g., Diwali, Christmas, Ramadan), include relevant cultural tags (e.g., "Indian", "Western", "Islamic")
- Choose gender logically based on roles, or randomly if not specified`;

      const mainResponse = await fetchWithJwt(GEMINI_FUNCTION_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: mainPrompt }),
      });

      const mainData = await mainResponse.json();
      const output = mainData.reply || mainData.answer || '';
      
      addDebugInfo('Step 1: Raw AI Response', {
        rawOutput: output,
        responseStatus: mainResponse.status,
        responseHeaders: Object.fromEntries(mainResponse.headers.entries())
      });
      
      let parsed;
      try {
        const cleaned = output.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/```$/i, '').trim();
        parsed = JSON.parse(cleaned);
        addDebugInfo('Step 1: Parsed AI Response', {
          cleanedOutput: cleaned,
          parsedData: parsed
        });
      } catch (parseError) {
        addDebugInfo('Step 1: Parse Error', {
          error: parseError,
          rawOutput: output
        });
        throw new Error('Failed to parse AI response for scenario generation');
      }

      // Validate required fields
      if (!parsed.scenario || !parsed.your_role || !parsed.bot_role || !parsed.bot_gender || !parsed.your_gender || !Array.isArray(parsed.tags)) {
        addDebugInfo('Step 1: Validation Failed', {
          missingFields: {
            scenario: !parsed.scenario,
            your_role: !parsed.your_role,
            bot_role: !parsed.bot_role,
            bot_gender: !parsed.bot_gender,
            your_gender: !parsed.your_gender,
            tags: !Array.isArray(parsed.tags)
          },
          receivedData: parsed
        });
        throw new Error('AI response missing required fields');
      }

      addDebugInfo('Step 1: Validation Passed', {
        validatedFields: {
          scenario: parsed.scenario,
          your_role: parsed.your_role,
          bot_role: parsed.bot_role,
          bot_gender: parsed.bot_gender,
          your_gender: parsed.your_gender,
          tags: parsed.tags
        }
      });

      // Step 2: Generate ALL translations concurrently (English → All ${NATIVE_LANGUAGES.length} languages)
      // This takes longer upfront but saves time for all future users accessing this scenario
      addDebugInfo('Step 2: Starting translations', `Translating to ${NATIVE_LANGUAGES.length} languages...`);
      console.log(`Translating to ${NATIVE_LANGUAGES.length} languages...`);
      
      const translationStartTime = Date.now();
      const [scenarioTranslations, yourRoleTranslations, botRoleTranslations, tagsTranslations] = await Promise.all([
        translateToAllLanguages(parsed.scenario, 'scenario'),
        translateToAllLanguages(parsed.your_role, 'role'),
        translateToAllLanguages(parsed.bot_role, 'role'),
        translateToAllLanguages(parsed.tags, 'tags')
      ]);
      const translationEndTime = Date.now();

      addDebugInfo('Step 2: Translations Complete', {
        translationTime: `${translationEndTime - translationStartTime}ms`,
        scenarioTranslations,
        yourRoleTranslations,
        botRoleTranslations,
        tagsTranslations,
        languageCount: NATIVE_LANGUAGES.length
      });

      // Step 3: Assign voice labels based on gender (language-agnostic)
      const botVoice = getRandomVoiceByGender(parsed.bot_gender);
      const yourVoice = getRandomVoiceByGender(parsed.your_gender);

      addDebugInfo('Step 3: Voice Assignment', {
        botGender: parsed.bot_gender,
        botVoice,
        yourGender: parsed.your_gender,
        yourVoice
      });

      // Step 4: Validate ALL data is complete before saving (including all translations)
      const requiredFields = [
        parsed.scenario,
        parsed.your_role,
        parsed.bot_role,
        parsed.bot_gender,
        parsed.your_gender,
        parsed.tags,
        scenarioTranslations,
        yourRoleTranslations,
        botRoleTranslations,
        tagsTranslations,
        botVoice,
        yourVoice
      ];

      // Check if any required field is missing or empty
      const hasEmptyFields = requiredFields.some(field => {
        if (Array.isArray(field)) return field.length === 0;
        if (typeof field === 'object') {
          const keys = Object.keys(field);
          // Must have translations for all languages
          return keys.length !== NATIVE_LANGUAGES.length || keys.some(key => !field[key]);
        }
        return !field || field.toString().trim() === '';
      });

      addDebugInfo('Step 4: Final Validation', {
        hasEmptyFields,
        fieldValidation: {
          scenario: !!parsed.scenario,
          your_role: !!parsed.your_role,
          bot_role: !!parsed.bot_role,
          bot_gender: !!parsed.bot_gender,
          your_gender: !!parsed.your_gender,
          tags: Array.isArray(parsed.tags) && parsed.tags.length > 0,
          scenarioTranslations: Object.keys(scenarioTranslations).length === NATIVE_LANGUAGES.length,
          yourRoleTranslations: Object.keys(yourRoleTranslations).length === NATIVE_LANGUAGES.length,
          botRoleTranslations: Object.keys(botRoleTranslations).length === NATIVE_LANGUAGES.length,
          tagsTranslations: Object.keys(tagsTranslations).length === NATIVE_LANGUAGES.length,
          botVoice: !!botVoice,
          yourVoice: !!yourVoice
        }
      });

      if (hasEmptyFields) {
        throw new Error('Failed to generate complete scenario data with all translations. Please try again.');
      }

      // Step 5: Save to database - only if ALL data is complete (including all translations)
      if (APPWRITE_RESOURCE_DATABASE_ID && APPWRITE_ROLEPLAY_COLLECTION_ID) {
        const docId = ID.unique();
        // Convert translation objects to arrays with language codes for Appwrite
        const scenarioTranslateArray = Object.entries(scenarioTranslations).map(([lang, text]) => `${lang}:${text}`);
        const yourRoleTranslateArray = Object.entries(yourRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        const botRoleTranslateArray = Object.entries(botRoleTranslations).map(([lang, text]) => `${lang}:${text}`);
        
        // For tags, create language-prefixed strings for each tag
        const tagsTranslateArray = Object.entries(tagsTranslations).flatMap(([lang, tags]) => 
          tags.map((tag: string) => `${lang}:${tag}`)
        );

        const docData = {
          scenario: parsed.scenario,
          your_role: parsed.your_role,
          bot_role: parsed.bot_role,
          scenario_translate: scenarioTranslateArray, // Array of "lang:translation" strings
          your_role_translate: yourRoleTranslateArray, // Array of "lang:translation" strings
          bot_role_translate: botRoleTranslateArray, // Array of "lang:translation" strings
          bot_gender: parsed.bot_gender,
          bot_voice: botVoice, // Language-agnostic voice label
          your_gender: parsed.your_gender,
          your_voice: yourVoice, // Language-agnostic voice label
          tags: parsed.tags,
          tags_translate: tagsTranslateArray, // Array of "lang:tag" strings
          private: privacy,
          creator: userId,
          premium: true, // Set premium = true for newly created scenarios
        };

        addDebugInfo('Step 5: Saving to Database', {
          docId,
          docData,
          databaseId: APPWRITE_RESOURCE_DATABASE_ID,
          collectionId: APPWRITE_ROLEPLAY_COLLECTION_ID
        });

        // Note: Not including scenario_image and bot_image as requested
        // These will be filled by a cron function later

        await databases.createDocument(
          APPWRITE_RESOURCE_DATABASE_ID,
          APPWRITE_ROLEPLAY_COLLECTION_ID,
          docId,
          docData
        );

        addDebugInfo('Step 5: Database Save Complete', {
          success: true,
          docId,
          message: `Successfully created scenario with translations for ${NATIVE_LANGUAGES.length} languages`
        });

        console.log(`Successfully created scenario with translations for ${NATIVE_LANGUAGES.length} languages`);
        
        // Wait a moment to show final debug info before navigating
        setTimeout(() => {
          // Navigate back to roleplay screen
          router.replace('/(features)/(roleplay)/roleplay');
        }, 2000);
      } else {
        addDebugInfo('Step 5: Database Configuration Error', {
          databaseId: APPWRITE_RESOURCE_DATABASE_ID,
          collectionId: APPWRITE_ROLEPLAY_COLLECTION_ID
        });
        throw new Error('Missing database configuration');
      }
    } catch (err: any) {
      console.error('Scenario generation error:', err);
      setDebugInfo(prev => [...prev, {
        step: 'ERROR',
        data: {
          error: err.message,
          stack: err.stack,
          timestamp: new Date().toLocaleTimeString()
        },
        timestamp: new Date().toLocaleTimeString()
      }]);
      throw err; // Re-throw error to be handled by handleGenerateScene
    }
  };

  // Show loading screen when generating
  if (loading) {
    return <LoadingRoleplay />;
  }

  // Show error screen if content was inappropriate
  if (showError) {
    return <ErrorContent onRegenerate={handleRegenerate} />;
  }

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
              </View>

              {/* Loading and Error States */}
              {error && (
                <Text className="text-red-500 my-2 text-center">{error}</Text>
              )}

              {/* Debug Information */}
              {showDebug && debugInfo.length > 0 && (
                <View className="mb-6 bg-gray-50 rounded-xl p-4">
                  <View className="flex-row items-center justify-between mb-3">
                    <Text className="text-lg font-bold text-gray-800">Debug Information</Text>
                    <TouchableOpacity
                      onPress={() => setShowDebug(false)}
                      className="bg-gray-200 rounded-full px-3 py-1"
                    >
                      <Text className="text-xs text-gray-600">Hide</Text>
                    </TouchableOpacity>
                  </View>
                  <ScrollView className="max-h-96" showsVerticalScrollIndicator={true}>
                    {debugInfo.map((info, index) => (
                      <View key={index} className="mb-3 bg-white rounded-lg p-3 border border-gray-200">
                        <View className="flex-row items-center justify-between mb-2">
                          <Text className="font-bold text-sm text-indigo-600">{info.step}</Text>
                          <Text className="text-xs text-gray-500">{info.timestamp}</Text>
                        </View>
                        <View className="bg-gray-100 rounded p-2">
                          <Text className="text-xs font-mono text-gray-800">
                            {typeof info.data === 'string' 
                              ? info.data 
                              : JSON.stringify(info.data, null, 2)}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </ScrollView>
                </View>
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

      <CustomAlert
        visible={showAlert}
        onClose={() => setShowAlert(false)}
        title={alertConfig.title}
        text={alertConfig.text}
        type={alertConfig.type}
      />
    </View>
  );
};

export default CreateScene; 